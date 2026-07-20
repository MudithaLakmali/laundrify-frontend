import Image from "next/image";
import Link from "next/link";
import Navbar from "./components/navbar";
import { Smartphone, Shirt, Truck, Star } from "lucide-react";

export default function Home() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen flex items-center justify-center bg-[#ffffff] ">
        {/* Content Wrapper */}
        <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 items-center gap-12">
          {/* LEFT SIDE - Text */}
          <div className="">
            <h1 className="text-5xl font-bold mb-3 font-[Changa_One] text-[#104a5f]">
              Where Laundry Meets Convenience.
            </h1>

            {/* Underline */}
            <div className="w-44 h-1 bg-[#104a5f] mb-5 rounded"></div>

            <p className="text-lg mb-8 mt-15 text-[#104a5f]">
              Laundrify connects customers, laundries, and drivers in one place.
              Customers get easy laundry services, laundries handle orders
              smoothly, and drivers deliver clothes quickly and reliably.
            </p>

            {/* Buttons */}
            <div className="flex gap-4">
              <Link href="/signup">
                <button className="px-6 py-3 bg-[#104a5f] text-white rounded-lg font-medium hover:opacity-90 hover:scale-105 transition-transform duration-200 shadow-md hover:shadow-lg">
                  Get Started
                </button>
              </Link>

              <Link href="/login">
                <button className="px-6 py-3 border-2 border-[#F9733E] text-[#104a5f] rounded-lg font-medium hover:bg-[#104a5f] hover:text-white hover:scale-105 transition-transform duration-200 shadow-md hover:shadow-lg">
                  Login
                </button>
              </Link>
            </div>
          </div>

          {/* RIGHT SIDE - Image */}
          <div className="flex justify-center md:justify-end">
            <Image
              src="/images/washing machine.jpeg"
              alt="Laundrify Hero"
              width={500}
              height={350}
              priority
            />
          </div>
        </div>
      </main>

      {/* HOW IT WORKS SECTION - Minimalistic */}
      <section className="bg-[#e7eae8] py-16 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-[#104a5f] mb-16 font-[Changa_One]">
            How It Works
          </h2>

          {/* Steps Grid - Enhanced with color and style */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Step 1 - Place Order */}
            <div className="flex flex-col items-center gap-4 bg-white rounded-2xl p-6 shadow-md hover:scale-105 hover:shadow-xl transition-transform duration-200 cursor-pointer">
              <div className=" p-4 rounded-full mb-2 flex items-center justify-center">
                <Shirt className="w-10 h-10 text-[#F9733E]" />
              </div>
              <h3 className="text-xl font-semibold text-[#104a5f]">
                Place Order
              </h3>
              <p className="text-[#104a5f] opacity-80 text-center text-sm">
                Select services and schedule pickup at your convenience.
              </p>
            </div>

            {/* Step 2 - Laundry Processing */}
            <div className="flex flex-col items-center gap-4 bg-white rounded-2xl p-6 shadow-md hover:scale-105 hover:shadow-xl transition-transform duration-200 cursor-pointer">
              <div className=" p-4 rounded-full mb-2 flex items-center justify-center">
                <Smartphone className="w-10 h-10 text-[#F9733E]" />
              </div>
              <h3 className="text-xl font-semibold text-[#104a5f]">
                Laundry Processing
              </h3>
              <p className="text-[#104a5f] opacity-80 text-center text-sm">
                Our partner laundries handle your items efficiently.
              </p>
            </div>

            {/* Step 3 - Delivery */}
            <div className="flex flex-col items-center gap-4 bg-white rounded-2xl p-6 shadow-md hover:scale-105 hover:shadow-xl transition-transform duration-200 cursor-pointer">
              <div className=" p-4 rounded-full mb-2 flex items-center justify-center">
                <Truck className="w-10 h-10 text-[#F9733E]" />
              </div>
              <h3 className="text-xl font-semibold text-[#104a5f]">Delivery</h3>
              <p className="text-[#104a5f] opacity-80 text-center text-sm">
                Driver delivers fresh laundry to your doorstep.
              </p>
            </div>

            {/* Step 4 - Rate & Review */}
            <div className="flex flex-col items-center gap-4 bg-white rounded-2xl p-6 shadow-md hover:scale-105 hover:shadow-xl transition-transform duration-200 cursor-pointer">
              <div className="p-4 rounded-full mb-2 flex items-center justify-center">
                <Star className="w-10 h-10 text-[#F9733E]" />
              </div>
              <h3 className="text-xl font-semibold text-[#104a5f]">
                Rate & Review
              </h3>
              <p className="text-[#104a5f] opacity-80 text-center text-sm">
                Share your feedback to maintain high service quality.
              </p>
            </div>
          </div>
        </div>
      </section>
      {/* WHY CHOOSE US SECTION */}
      <section className="bg-[#e7eae8] py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-[#104a5f] mb-12 text-center font-[Changa_One]">
            Why Choose Laundrify?
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white border-l-4 border-[#104a5f] p-6 rounded-xl shadow-md hover:scale-105 hover:shadow-xl transition-transform duration-200 cursor-pointer">
              <h3 className="font-semibold text-[#104a5f] text-lg mb-2">
                Fast & Reliable Service
              </h3>
              <p className="text-[#104a5f]">
                On-time laundry every time—so you never wait.
              </p>
            </div>

            <div className="bg-white border-l-4 border-[#104a5f] p-6 rounded-xl shadow-md hover:scale-105 hover:shadow-xl transition-transform duration-200 cursor-pointer">
              <h3 className="font-semibold text-[#104a5f] text-lg mb-2">
                Convenient Pickup & Delivery
              </h3>
              <p className="text-[#104a5f]">
                We come to you and drop off your fresh laundry at your doorstep.
              </p>
            </div>

            <div className="bg-white border-l-4 border-[#104a5f] p-6 rounded-xl shadow-md hover:scale-105 hover:shadow-xl transition-transform duration-200 cursor-pointer">
              <h3 className="font-semibold text-[#104a5f] text-lg mb-2">
                Affordable Pricing
              </h3>
              <p className="text-[#104a5f]">
                Quality laundry service without hurting your wallet.
              </p>
            </div>

            <div className="bg-white border-l-4 border-[#104a5f] p-6 rounded-xl shadow-md hover:scale-105 hover:shadow-xl transition-transform duration-200 cursor-pointer">
              <h3 className="font-semibold text-[#104a5f] text-lg mb-2">
                Eco-Friendly Cleaning
              </h3>
              <p className="text-[#104a5f]">
                Safe detergents and energy-efficient machines for a greener
                planet.
              </p>
            </div>

            <div className="bg-white border-l-4 border-[#104a5f] p-6 rounded-xl shadow-md hover:scale-105 hover:shadow-xl transition-transform duration-200 cursor-pointer">
              <h3 className="font-semibold text-[#104a5f] text-lg mb-2">
                Professional Care
              </h3>
              <p className="text-[#104a5f]">
                Clothes handled by experts, ensuring no stains or damage.
              </p>
            </div>

            <div className="bg-white border-l-4 border-[#104a5f] p-6 rounded-xl shadow-md hover:scale-105 hover:shadow-xl transition-transform duration-200 cursor-pointer">
              <h3 className="font-semibold text-[#104a5f] text-lg mb-2">
                Easy Online Booking
              </h3>
              <p className="text-[#104a5f]">
                Book your laundry in just a few clicks—simple and hassle-free.
              </p>
            </div>
          </div>
        </div>
      </section>
      {/* CUSTOMER REVIEWS SECTION */}
      <section className="bg-[#e7eae8] py-20 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-[#104a5f] mb-12 font-[Changa_One]">
            What Our Customers Say
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Review 1 */}
            <div className="bg-white p-6 rounded-2xl shadow-md flex flex-col items-center gap-4 hover:scale-105 hover:shadow-xl transition-transform duration-200 cursor-pointer">
              <p className="text-[#104a5f] opacity-90 text-sm text-center">
                "Laundrify is amazing! My laundry is always clean and delivered
                on time. Highly recommend!"
              </p>
              <div className="flex items-center gap-3 mt-4">
                <img
                  src="/images/review person.png"
                  alt="User 1"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <span className="text-[#104a5f] font-semibold">
                  Lakmali peligedara
                </span>
              </div>
            </div>

            {/* Review 2 */}
            <div className="bg-white p-6 rounded-2xl shadow-md flex flex-col items-center gap-4 hover:scale-105 hover:shadow-xl transition-transform duration-200 cursor-pointer">
              <p className="text-[#104a5f] opacity-90 text-sm text-center">
                "Super convenient and reliable. The pickup and delivery service
                is a game-changer."
              </p>
              <div className="flex items-center gap-3 mt-4">
                <img
                  src="/images/review person.png"
                  alt="User 2"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <span className="text-[#104a5f] font-semibold">
                  Chathuri wathsala
                </span>
              </div>
            </div>

            {/* Review 3 */}
            <div className="bg-white p-6 rounded-2xl shadow-md flex flex-col items-center gap-4 hover:scale-105 hover:shadow-xl transition-transform duration-200 cursor-pointer">
              <p className="text-[#104a5f] opacity-90 text-sm text-center">
                "Affordable pricing and eco-friendly cleaning make Laundrify my
                go-to laundry service."
              </p>
              <div className="flex items-center gap-3 mt-4">
                <img
                  src="/images/review person.png"
                  alt="User 3"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <span className="text-[#104a5f] font-semibold">
                  Anjalee Amarakoon
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#ffffff] py-8">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Brand */}
            <div className="text-[#104a5f]">
              <h3 className="text-2xl font-bold font-[Changa_One]">
                Laundrify
              </h3>
            </div>

            {/* Links */}
            <div className="flex gap-8 text-[#104a5f]">
              <a
                href="#"
                className="hover:opacity-80 hover:scale-110 transition-transform duration-200"
              >
                About
              </a>
              <a
                href="#"
                className="hover:opacity-80 hover:scale-110 transition-transform duration-200"
              >
                Services
              </a>
              <a
                href="#"
                className="hover:opacity-80 hover:scale-110 transition-transform duration-200"
              >
                Contact
              </a>
              <a
                href="#"
                className="hover:opacity-80 hover:scale-110 transition-transform duration-200"
              >
                Privacy
              </a>
            </div>
          </div>

          {/* Copyright */}
          <div className="mt-6 pt-6 border-t border-[#102D1F] border-opacity-20 text-center">
            <p className="text-[#104a5f] text-sm">
              © 2024 Laundrify. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
