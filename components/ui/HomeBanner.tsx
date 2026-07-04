"use client"

import React from 'react'
import { Title } from './text'
import Link from 'next/link'
import { banner1, banner2, banner3, banner4 } from '@/images'
import Image from 'next/image'
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel'
import Autoplay from 'embla-carousel-autoplay'

const HomeBanner = () => {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)

  const plugin = React.useRef(
    Autoplay({ delay: 4000, stopOnInteraction: false })
  )

  const banners = [
    { src: banner1, alt: 'banner1', bgColor: '#d6c3bc' },
    { src: banner2, alt: 'banner2', bgColor: '#d7b49e' },
    { src: banner3, alt: 'banner3', bgColor: '#ecd5c4' },
    { src: banner4, alt: 'banner4', bgColor: '#cba07f' },
  ]

  React.useEffect(() => {
    if (!api) return

    setCurrent(api.selectedScrollSnap())

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap())
    })
  }, [api])

  return (
    <div
      className='flex flex-col md:flex-row items-center justify-between overflow-hidden transition-all duration-500 ease-in-out rounded-lg p-0 md:py-0 md:px-16 lg:px-24 bg-transparent md:bg-[var(--banner-bg)]'
      style={{ '--banner-bg': banners[current]?.bgColor || '#fcead7' } as React.CSSProperties}
    >
      <div className='hidden md:block space-y-5 py-8'>
        <Title>Grab up to 50% off on <br />
          Selected products
        </Title>
        <Link className="bg-shop-dark-yellow/90 text-white/90 px-5 py-2 rounded-md text-sm font-semibold hover:text-white hover:bg-shop-dark-yellow hoverEffect inline-block" href={"/shop"}>Buy Now</Link>
      </div>
      <div className="w-full md:w-[400px] lg:w-[450px]">
        <Carousel
          setApi={setApi}
          plugins={[plugin.current]}
          className="w-full"
          opts={{
            loop: true,
          }}
        >
          <CarouselContent>
            {banners.map((banner, index) => (
              <CarouselItem key={index} className="flex justify-center items-center">
                <div className="relative w-full overflow-hidden flex justify-center items-center py-0 md:py-4">
                  <Image
                    className="w-full h-auto object-contain rounded-md transform hover:scale-105 transition-transform duration-500"
                    src={banner.src}
                    alt={banner.alt}
                    priority={index === 0}
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </div>
  )
}

export default HomeBanner

