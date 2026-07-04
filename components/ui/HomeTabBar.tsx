import { productType } from '@/constants/data'
import Link from 'next/link'
import React from 'react'

interface Props {
  selectedTab: string;
  onTabSelect: (tab: string) => void;
}

const HomeTabBar = ({ selectedTab, onTabSelect }: Props) => {
  return (
    <div className='w-full'>
      <div className="w-full grid grid-cols-3 sm:grid-cols-6 gap-2">
        {productType?.map((item) => {
          const isActive = selectedTab === item?.title;
          return (
            <button
              key={item?.title}
              onClick={() => onTabSelect(item?.title)}
              className={`w-full text-center border rounded-full py-1.5 px-2 text-sm font-medium hover:cursor-pointer transition-all duration-300
                ${isActive ? 'btn-tab--active' : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900'}`}
              aria-pressed={isActive}
            >
              {item?.title}
            </button>
          )
        })}
        <Link 
          className='w-full text-center border border-neutral-200 dark:border-neutral-800 rounded-full py-1.5 px-4 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900 hover:cursor-pointer transition-all duration-300'
          href="/shop"
        >
          See all
        </Link>
      </div>
    </div>
  )
}

export default HomeTabBar