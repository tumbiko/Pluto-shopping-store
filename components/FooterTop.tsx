import { Clock, Mail, MapPin, Phone } from "lucide-react";
import React from "react";
import Container from "./Container";
import { STORE } from "@/lib/storeInfo";

interface ContactItemData {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}

const data: ContactItemData[] = [
  {
    title: "Visit Us",
    subtitle: STORE.location,
    icon: (
      <MapPin className="h-6 w-6 text-gray-600 dark:text-gray-300 group-hover:text-shop-dark-yellow dark:group-hover:text-shop-golden transition-colors" />
    ),
  },
  {
    title: "Contact Us",
    subtitle: STORE.phone,
    icon: (
      <Phone className="h-6 w-6 text-gray-600 dark:text-gray-300 group-hover:text-shop-dark-yellow dark:group-hover:text-shop-golden transition-colors" />
    ),
  },
  {
    title: "Working Hours",
    subtitle: STORE.hours,
    icon: (
      <Clock className="h-6 w-6 text-gray-600 dark:text-gray-300 group-hover:text-shop-dark-yellow dark:group-hover:text-shop-golden transition-colors" />
    ),
  },
  {
    title: "Email Us",
    subtitle: STORE.email,
    icon: (
      <Mail className="h-6 w-6 text-gray-600 dark:text-gray-300 group-hover:text-shop-dark-yellow dark:group-hover:text-shop-golden transition-colors" />
    ),
  },
];

const FooterTop = () => {
  return (
    <Container>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8 py-6 border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
        {data?.map((item, index) => (
          <div
            key={index}
            className="flex items-start gap-2 md:gap-3 group hover:bg-gray-50 dark:hover:bg-[#1a1a1a] p-1 md:p-4 rounded-md transition-colors duration-300 min-h-16"
          >
            <div className="shrink-0">
              {item?.icon}
            </div>
            <div>
              <h3 className="font-semibold text-xs md:text-sm text-gray-900 dark:text-gray-100 group-hover:text-shop-dark-yellow dark:group-hover:text-shop-golden transition-colors duration-300">
                {item?.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-xs md:text-sm mt-1 group-hover:text-gray-900 dark:group-hover:text-gray-200 transition-colors duration-300 break-all">
                {item?.subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
};

export default FooterTop;
