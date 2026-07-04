import React, { FC, useState, useEffect } from 'react';
import Logo from './Logo';
import { X, Sun, Moon } from 'lucide-react';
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
  const sidebarRef = useOutsideClick<HTMLDivElement>(onClose);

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
      className={`fixed inset-0 z-50 transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div
        ref={sidebarRef}
        className="h-screen w-[77%] max-w-4xl bg-white dark:bg-black border-r border-gray-200 dark:border-neutral-900 p-10 flex flex-col gap-6 relative transition-colors duration-300 text-gray-900 dark:text-white shadow-2xl"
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
          {headerData?.map((item) => (
            <Link
              href={item?.href}
              key={item?.name}
              onClick={onClose}
              className={`hover:text-shop-dark-yellow dark:hover:text-shop-golden transition-colors duration-200 ${
                pathname === item?.href
                  ? 'text-shop-dark-yellow dark:text-shop-golden font-bold'
                  : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              {item?.name}
            </Link>
          ))}
          {/* Track Delivery Link */}
          <Link
            href="/trackdelivery"
            onClick={onClose}
            className={`hover:text-shop-dark-yellow dark:hover:text-shop-golden transition-colors duration-200 ${
              pathname === '/trackdelivery'
                ? 'text-shop-dark-yellow dark:text-shop-golden font-bold'
                : 'text-gray-700 dark:text-gray-300'
            }`}
          >
            Track Delivery
          </Link>
        </div>

        {/* Social Media */}
        <SocialMedia
          iconClassName="border-gray-200 dark:border-neutral-800 hover:border-shop-dark-yellow dark:hover:border-shop-golden text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-900"
          className="mt-4"
        />

        {/* Dark Mode Toggle */}
        <button
          onClick={toggleTheme}
          className="absolute bottom-10 right-10 p-3 rounded-full border border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800 flex items-center justify-center transition-all duration-300 shadow-md"
        >
          {isDark ? <Sun className="w-5 h-5 text-shop-dark-yellow dark:text-shop-golden" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
};

export default SideMenu;
