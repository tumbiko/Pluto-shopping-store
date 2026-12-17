import React, { FC, useState, useEffect } from 'react';
import Logo from './Logo';
import { X, Sun, Moon, Home, ShoppingBag, BookOpen, Flame, Truck, MapPin } from 'lucide-react';
import Link from 'next/link';
import { headerData } from '@/constants/data';
import { usePathname } from 'next/navigation';
import SocialMedia from './SocialMedia';
import { useOutsideClick } from '@/hooks';

interface SideBarProps {
  isOpen: boolean;
  onClose: () => void;
}

const SideMenu: FC<SideBarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const sidebarRef = useOutsideClick<HTMLDivElement>(onClose, isOpen);

  const [isDark, setIsDark] = useState(false);

  // Optional: persist theme in localStorage
  useEffect(() => {
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex transition-opacity duration-300 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Backdrop Overlay */}
      <div
        className="absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-[1px] transition-opacity duration-300 cursor-pointer"
        onClick={onClose}
      />

      {/* Sidebar Panel */}
      <div
        ref={sidebarRef}
        className={`h-screen h-dvh w-[77%] max-w-4xl bg-white dark:bg-black border-r border-gray-200 dark:border-neutral-900 px-10 pt-[calc(2.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] flex flex-col gap-6 relative overflow-y-auto overscroll-contain transition-all duration-300 transform text-gray-900 dark:text-white shadow-2xl ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-5">
          <Logo className="text-black dark:text-white hover:text-shop-dark-yellow dark:hover:text-shop-golden" />
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-shop-dark-yellow dark:text-gray-400 dark:hover:text-shop-golden transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex flex-col gap-6 text-lg font-semibold tracking-wide mt-10">
          {headerData?.map((item) => {
            const Icon = {
              home: Home,
              shop: ShoppingBag,
              blog: BookOpen,
              'hot deals': Flame,
            }[item?.name?.toLowerCase()] || ShoppingBag;

            return (
              <Link
                href={item?.href}
                key={item?.name}
                onClick={onClose}
                className={`flex items-center gap-3 hover:text-shop-dark-yellow dark:hover:text-shop-golden transition-colors duration-200 ${pathname === item?.href
                    ? 'text-shop-dark-yellow dark:text-shop-golden font-bold'
                    : 'text-gray-700 dark:text-gray-300'
                  }`}
              >
                <Icon className="w-5 h-5" />
                <span className="capitalize">{item?.name}</span>
              </Link>
            );
          })}
          {/* Track Delivery Link */}
          <Link
            href="/trackdelivery"
            onClick={onClose}
            className={`flex items-center gap-3 hover:text-shop-dark-yellow dark:hover:text-shop-golden transition-colors duration-200 ${pathname === '/trackdelivery'
                ? 'text-shop-dark-yellow dark:text-shop-golden font-bold'
                : 'text-gray-700 dark:text-gray-300'
              }`}
          >
            <Truck className="w-5 h-5" />
            <span>Track Delivery</span>
          </Link>
          {/* Manage Addresses Link */}
          <Link
            href="/add-new-address"
            onClick={onClose}
            className={`flex items-center gap-3 hover:text-shop-dark-yellow dark:hover:text-shop-golden transition-colors duration-200 ${pathname === '/add-new-address'
                ? 'text-shop-dark-yellow dark:text-shop-golden font-bold'
                : 'text-gray-700 dark:text-gray-300'
              }`}
          >
            <MapPin className="w-5 h-5" />
            <span>Manage Addresses</span>
          </Link>
        </div>

        {/* Social Media */}
        <SocialMedia
          iconClassName="border-gray-200 dark:border-neutral-800 hover:border-shop-dark-yellow dark:hover:border-shop-golden text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-900"
          className="mt-4"
        />

        {/* Dark Mode Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="mt-auto self-end p-3 rounded-full border border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800 flex items-center justify-center transition-all duration-300 shadow-md"
        >
          {isDark ? <Sun className="w-5 h-5 text-shop-dark-yellow dark:text-shop-golden" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
};

export default SideMenu;
