"use client";

import React, { useCallback, useEffect, useState } from "react";
import Container from "@/components/Container";
import AddNewAddress from "@/components/ui/AddNewAddress";
import AddToWishList from "@/components/ui/AddToWishListButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import EmptyCart from "@/components/ui/EmptyCart";
import { Label } from "@/components/ui/label";
import { detectOperatorFromPhone, OPERATOR_REF_IDS } from "@/lib/mobileOperator";
import NoAccessToCart from "@/components/ui/NoAccessToCart";
import PriceFormatter from "@/components/ui/PriceFormatter";
import QuantityButtons from "@/components/ui/QuantityButtons";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import useStore from "@/store";
import { useAuth, useUser } from "@clerk/nextjs";
import { ShoppingBag, Trash } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import type { Product } from "@/sanity.types";

type ProductMinimal = Product & {
  _type: string;
  _createdAt: string;
  _updatedAt: string;
  _rev: string;
};


/** Sanity address shape aligned with your schema (firstName + lastName) */
export interface ExtendedSanityAddress {
  _id: string;
  _type?: "address";
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  operator?: string; // short_code or id
  operatorRefId?: string; // ref_id from PayChangu
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  default?: boolean;
  createdAt?: string;
}

/** Operator shape returned from PayChangu API */
interface Operator {
  id: number | string;
  name: string;
  short_code: string;
  ref_id: string;
  logo?: string | null;
  supports_withdrawals?: boolean;
  supported_country?: { name: string; currency: string };
}

/** groupedItems from store -> we only need product part for rendering here */
type GroupedItem = { product: ProductMinimal };

/**
 * Cart Page
 */
const CartPage: React.FC = () => {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [addresses, setAddresses] = useState<ExtendedSanityAddress[] | null>(null);
  const [selectedAddress, setSelectedAddress] = useState<ExtendedSanityAddress | null>(null);
  const [loading, setLoading] = useState(false);

  // store API (assumed stable)
  const {
    deleteCartProduct,
    getTotalPrice,
    getItemCount,
    getSubTotalPrice,
    resetCart,
  } = useStore();

  // we expect getGroupedItems to return an array of grouped product objects
  const groupedItems = useStore((state) => state.getGroupedItems()) as GroupedItem[] | undefined;
  const { isSignedIn } = useAuth();
  const { user } = useUser();

  // --- Fetch addresses from Sanity (typed) ---
  const fetchAddresses = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const query = `*[_type=="address" && userId == $userId] | order(createdAt desc){
        _id, firstName, lastName, email, phone, operator, operatorRefId, address, city, state, zip, "default": default
      }`;
      const data = (await client.fetch(query, { userId: user.id })) as ExtendedSanityAddress[];
      setAddresses(data ?? []);
      const defaultAddr = data?.find((a) => a.default);
      setSelectedAddress(defaultAddr ?? (data && data.length ? data[0] : null));
    } catch (error) {
      console.error("Address fetching error", error);
      setAddresses([]);
      setSelectedAddress(null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // --- Fetch PayChangu operators ---
  const fetchOperators = useCallback(async () => {
    try {
      const res = await fetch("/api/paychangu/get-operators");
      if (!res.ok) {
        console.error("fetchOperators: non-ok response", res.status);
        return;
      }
      const json = await res.json();
      const ops = Array.isArray(json.data) ? json.data : json;
      setOperators(ops as Operator[]);
    } catch (err) {
      console.error("Failed to fetch operators", err);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchAddresses();
      fetchOperators();
    }
  }, [user, fetchAddresses, fetchOperators]);

  // The operator comes from the address (set when the address is saved).
  // Order: saved ref_id → saved operator id/short_code → phone prefix.
  const resolveOperatorRefId = (addr: ExtendedSanityAddress | null): string | null => {
    if (!addr) return null;
    if (addr.operatorRefId) return addr.operatorRefId;
    if (addr.operator) {
      const found = operators.find(
        (op) => op.short_code === addr.operator || String(op.id) === addr.operator
      );
      if (found) return found.ref_id;
    }
    const detected = detectOperatorFromPhone(addr.phone);
    return detected ? OPERATOR_REF_IDS[detected] : null;
  };

  const operatorNameFor = (addr: ExtendedSanityAddress | null): string => {
    const refId = resolveOperatorRefId(addr);
    return (
      (refId && operators.find((o) => o.ref_id === refId)?.name) ||
      (addr?.operator && /[A-Za-z]{3,}/.test(addr.operator) ? addr.operator : "") ||
      "Not set"
    );
  };

  // Reset cart with confirmation
  const handleResetCart = () => {
    if (typeof window !== "undefined" && window.confirm("Are you sure you want to reset your cart?")) {
      resetCart();
      toast.success("Cart reset successfully!");
    }
  };

  // Checkout using PayChangu mobile-money initialize endpoint via server route
const handleCheckout = async () => {
  if (!selectedAddress) {
    toast.error("Please select an address first.");
    return;
  }

  const operatorRefId = resolveOperatorRefId(selectedAddress);
  if (!operatorRefId) {
    toast.error("This address has no mobile money operator. Edit the address to set one.");
    return;
  }

  const userEmail = user?.emailAddresses?.[0]?.emailAddress;
  if (!userEmail) {
    toast.error("Please add an email to your profile for payment notifications.");
    return;
  }

  setLoading(true);

  try {
    const mobile = selectedAddress.phone;
    const amount = Number(getTotalPrice());
    const chargeId = `order-${Date.now()}`;

    const payload = {
      mobile,
      mobile_money_operator_ref_id: operatorRefId,
      amount: amount.toString(),
      charge_id: chargeId,
      email: userEmail,
      first_name: selectedAddress.firstName || user?.firstName || "",
      last_name: selectedAddress.lastName || user?.lastName || "",
      items: groupedItems,
      metadata: {
        orderNumber: chargeId,
        customerName: `${selectedAddress.firstName || user?.firstName || ""} ${selectedAddress.lastName || user?.lastName || ""}`.trim(),
        customerEmail: userEmail,
        clerkUserId: user?.id,
        address: selectedAddress
      }
    };

    const res = await fetch("/api/mobile-money/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    console.log("📤 Mobile Money charge response:", data);

    // Payment could not be started (nothing was charged): stay on the cart and say why
    if (!res.ok || data.status !== "success") {
      toast.error(
        data?.message && data.message !== "Payment initiated"
          ? `${data.message}`
          : "We couldn't start your payment. You have not been charged. Please try again.",
        { duration: 7000 }
      );
      return;
    }

    toast.success("Payment request sent. Please approve the charge on your phone.");

    // ⭐ Wait for payment verification
   const verificationStatus = await waitForPaymentVerification(data.charge_id);

if (verificationStatus === "success") {
  window.location.href = `/success?ref=${data.charge_id}`;
} else if (verificationStatus === "failed") {
  window.location.href = `/payment/failed`;
} else {
  toast("Payment is still pending. Please check your mobile device.");
}
  } catch (error) {
    console.error("❌ PayChangu API error:", error);
    toast.error("We couldn't reach the payment service. Check your connection and try again.", { duration: 7000 });
  } finally {
    setLoading(false);
  }
};

const waitForPaymentVerification = async (chargeId: string, maxAttempts = 20) => {
  let attempts = 0;

  // Small initial delay so backend can process the payment
  await new Promise((resolve) => setTimeout(resolve, 2000));

  while (attempts < maxAttempts) {
    attempts++;

    try {
      const res = await fetch(`/api/paychangu/verify?charge_id=${chargeId}`);
      const data = await res.json();
      console.log("📡 Payment verification status:", data);

      if (data.status === "success") {
        return "success";
      } else if (data.status === "failed") {
        return "failed";
      } 
      // pending → wait 3 seconds and retry
      await new Promise((resolve) => setTimeout(resolve, 3000));
    } catch (err) {
      console.error("Error verifying payment:", err);
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }

  // max attempts reached → consider still pending
  return "pending";
};



const pollPaymentStatus = async (chargeId: string) => {
  try {
    const res = await fetch(`/api/paychangu/verify?charge_id=${chargeId}`);
    const data = await res.json();
    console.log("📡 Payment status polling:", data);

    if (data.status === "success") {
      window.location.href = `/success?ref=${chargeId}`;
    } else if (data.status === "failed") {
      window.location.href = `/payment/failed`;
    } else {
      // pending → retry after 3 seconds
      setTimeout(() => pollPaymentStatus(chargeId), 3000);
    }
  } catch (err) {
    console.error("Error polling payment status:", err);
    setTimeout(() => pollPaymentStatus(chargeId), 5000);
  }
};



  // Render
  return (
    <div className="bg-gray-50 dark:bg-[#121212] pb-52 md:pb-10 transition-colors duration-300">
      {isSignedIn ? (
        <Container>
          {groupedItems && groupedItems.length ? (
            <>
              <div className="flex items-center justify-between py-5 text-black dark:text-white">
                <div className="flex items-center gap-2">
                  <ShoppingBag />
                  <h1 className="font-bold text-2xl">Your Cart</h1>
                </div>
                <div className="md:hidden">
                  <AddNewAddress />
                </div>
              </div>

              <div className="grid lg:grid-cols-3 md:gap-8">
                {/* Products List */}
                <div className="lg:col-span-2 rounded-lg">
                  <div className="border bg-white dark:bg-[#1a1a1a] rounded-md transition-colors duration-300">
                    {groupedItems.map(({ product }) => {
                      const itemCount = getItemCount(product._id);
                      const priceNum = Number(product.price ?? 0);
                      return (
                        <div
                          key={product._id}
                          className="border-b last:border-b-0 p-2.5 flex items-center justify-between gap-5 border-gray-200 dark:border-gray-700 transition-colors duration-300"
                        >
                          <div className="flex flex-1 items-start gap-2 h-36 md:h-44">
                            {product.images && product.images.length > 0 && (
                              <Link
                                href={`/product/${product.slug?.current ?? ""}`}
                                className="border p-0.5 md:p-1 mr-2 rounded-md overflow-hidden group border-gray-200 dark:border-gray-700 transition-colors duration-300"
                              >
                                <Image
                                   src={urlFor(product.images[0]).url()} // ✅ generate the URL
                                  alt={product.name || "product image"}
                                  width={500}
                                  height={500}
                                  loading="lazy"
                                  className="w-32 md:w-40 h-32 md:h-40 object-cover group-hover:scale-105 hoverEffect"
                                />
                              </Link>
                            )}
                            <div className="h-full flex flex-1 flex-col justify-between py-1 text-black dark:text-gray-300 transition-colors duration-300">
                              <div className="flex flex-col gap-0.5 md:gap-1.5">
                                <h2 className="text-base font-semibold line-clamp-1">{product.name}</h2>
                                <p className="text-sm capitalize">
                                  Variant: <span className="font-semibold">{product.variant}</span>
                                </p>
                                <p className="text-sm capitalize">
                                  Status: <span className="font-semibold">{product.status}</span>
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <AddToWishList product={product} />
                                    </TooltipTrigger>
                                    <TooltipContent className="font-bold">Add to Favorite</TooltipContent>
                                  </Tooltip>
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <Trash
                                        onClick={() => {
                                          deleteCartProduct(product._id);
                                          toast.success("Product deleted successfully!");
                                        }}
                                        className="w-4 h-4 md:w-5 md:h-5 mr-1 text-gray-500 dark:text-gray-300 hover:text-red-600 hoverEffect transition-colors duration-300"
                                      />
                                    </TooltipTrigger>
                                    <TooltipContent className="font-bold">Delete product</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-start justify-between h-36 md:h-44 p-0.5 md:p-1">
                            <PriceFormatter
                              amount={priceNum * itemCount}
                              className="font-bold text-lg text-black dark:text-gray-200 transition-colors duration-300"
                            />
                            <QuantityButtons product={product} />
                          </div>
                        </div>
                      );
                    })}

                    <div className="p-4">
                      <Button onClick={handleResetCart} className="font-semibold" variant="destructive">
                        Reset Cart
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Order Summary & Address */}
                <div className="lg:col-span-1">
                  <div className="hidden md:inline-block w-full bg-white dark:bg-[#1a1a1a] p-6 rounded-lg border border-gray-200 dark:border-gray-700 transition-colors duration-300">
                    <h2 className="text-xl font-semibold mb-4 text-black dark:text-white">Order Summary</h2>
                    <div className="space-y-4 text-black dark:text-gray-300 transition-colors duration-300">
                      <div className="flex items-center justify-between">
                        <span>SubTotal</span>
                        <PriceFormatter amount={getSubTotalPrice()} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Discount</span>
                        <PriceFormatter amount={getSubTotalPrice() - getTotalPrice()} />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between font-semibold text-lg">
                        <span>Total</span>
                        <PriceFormatter
                          amount={getTotalPrice()}
                          className="text-lg font-bold text-black dark:text-gray-200"
                        />
                      </div>
                      <Button
                        className="w-full rounded-full tracking-wide font-semibold hoverEffect"
                        size="lg"
                        disabled={loading}
                        onClick={handleCheckout}
                      >
                        {loading ? "Please wait..." : "Proceed to Checkout"}
                      </Button>
                    </div>

                    {addresses && (
                      <div className="rounded-md bg-white dark:bg-[#1a1a1a] mt-5 transition-colors duration-300">
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-black dark:text-white">Delivery Address</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <RadioGroup
                              // defaultValue should be the selected address if present
                              defaultValue={addresses.find((addr) => addr.default)?._id.toString()}
                              onValueChange={(val) => {
                                const found = addresses.find((a) => a._id.toString() === val);
                                if (found) {
                                  setSelectedAddress(found);
                                }
                              }}
                            >
                              {addresses.map((address) => (
                                <div
                                  key={address._id}
                                  onClick={() => {
                                    setSelectedAddress(address);
                                  }}
                                  className={`flex items-center space-x-2 mb-4 cursor-pointer ${
                                    selectedAddress?._id === address._id
                                      ? "text-shop-dark-yellow dark:text-shop-golden"
                                      : "text-black dark:text-gray-300"
                                  } transition-colors duration-300`}
                                >
                                  <RadioGroupItem value={address._id.toString()} />
                                  <Label htmlFor={`address-${address._id}`} className="grid gap-1.5 flex-1">
                                    <span className="font-semibold">
                                      {address.firstName} {address.lastName}
                                    </span>
                                    <span className="text-sm text-black/60 dark:text-gray-400">
                                      {address.address}, {address.city}, {address.state} {address.zip}
                                    </span>
                                    <span className="text-sm text-gray-500">
                                      Operator:{" "}
                                      {operatorNameFor(address)}
                                    </span>
                                  </Label>
                                </div>
                              ))}
                            </RadioGroup>
                            <div className="mt-3">
                              <AddNewAddress />
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    )}
                  </div>
                </div>

                {/* Mobile Order Summary */}
                <div className="md:hidden fixed bottom-0 left-0 w-full bg-white dark:bg-[#1a1a1a] pt-2 transition-colors duration-300">
                  <div className="bg-white dark:bg-[#1a1a1a] p-4 rounded-lg border border-gray-200 dark:border-gray-700 mx-4 space-y-3 transition-colors duration-300">
                    <h2 className="text-black dark:text-white">Order Summary</h2>
                    <div className="space-y-4 text-black dark:text-gray-300">
                      <div className="flex items-center justify-between">
                        <span>SubTotal</span>
                        <PriceFormatter amount={getSubTotalPrice()} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Discount</span>
                        <PriceFormatter amount={getSubTotalPrice() - getTotalPrice()} />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between font-semibold text-lg">
                        <span>Total</span>
                        <PriceFormatter
                          amount={getTotalPrice()}
                          className="text-lg font-bold text-black dark:text-gray-200"
                        />
                      </div>

                      {/* Operator comes from the selected address; change it on the address page */}
                      {selectedAddress && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">
                            Paying with{" "}
                            <span className="font-semibold text-black dark:text-gray-200">
                              {operatorNameFor(selectedAddress)}
                            </span>{" "}
                            · {selectedAddress.phone}
                          </span>
                          <Link
                            href="/add-new-address"
                            className="text-shop-dark-yellow dark:text-shop-golden font-medium hover:underline"
                          >
                            Change
                          </Link>
                        </div>
                      )}

                      {!selectedAddress && (
                        <div>
                          <AddNewAddress />
                        </div>
                      )}

                      {selectedAddress && (
                        <Button
                          className="w-full rounded-full font-semibold tracking-wide hoverEffect"
                          size="lg"
                          disabled={loading}
                          onClick={handleCheckout}
                        >
                          {loading ? "Please wait..." : "Proceed to Checkout"}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <EmptyCart />
          )}
        </Container>
      ) : (
        <NoAccessToCart />
      )}
    </div>
  );
};

export default CartPage;
