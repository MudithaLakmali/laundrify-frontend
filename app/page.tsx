import Image from "next/image";
import Navbar from "./components/navbar";
import { Smartphone, Shirt, Truck, Star } from "lucide-react";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen flex items-center justify-center bg-[#B1CBC9] text-[#102D1F]">
        {/* Content Wrapper */}
        <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 items-center gap-12">
          {/* LEFT SIDE - Text */}
          <div className="">
            <h1 className="text-5xl font-bold mb-3 font-[Changa_One]">
              Where Laundry Meets Convenience.
            </h1>

            {/* Underline */}
            <div className="w-44 h-1 bg-[#102D1F] mb-5 rounded"></div>

            <p className="text-lg mb-8 mt-15">
              Laundrify connects customers, laundries, and drivers in one place.
              Customers get easy laundry services, laundries handle orders
              smoothly, and drivers deliver clothes quickly and reliably.
            </p>

            {/* Buttons */}
            <div className="flex gap-4">
              <button className="px-6 py-3 bg-[#102D1F] text-white rounded-lg font-medium hover:opacity-90 transition">
                Get Started
              </button>

              <button className="px-6 py-3 border-2 border-[#143F62] text-[#102D1F] rounded-lg font-medium hover:bg-[#102D1F] hover:text-white transition">
                Login
              </button>
            </div>
          </div>

          {/* RIGHT SIDE - Image */}
          <div className="flex justify-center md:justify-end">
            <Image
              src="/images/hero3.png"
              alt="Laundrify Hero"
              width={500}
              height={350}
              priority
            />
          </div>
        </div>
      </main>

      {/* HOW IT WORKS SECTION */}
      <section className="bg-[#B1CBC9] py-20 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Section Header - White Card */}
          <div className="bg-white rounded-2xl p-8 mb-12 text-center">
            <h2 className="text-4xl font-bold text-[#102D1F] mb-3 font-[Changa_One]">
              How It Works
            </h2>
            <div className="w-32 h-1 bg-[#102D1F] mx-auto rounded"></div>
          </div>

          {/* Steps Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Step 1 - Place Order */}
            <div className="bg-white rounded-2xl p-8 text-center hover:shadow-lg transition">
              <div className="w-20 h-20 bg-[#B1CBC9] rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl font-bold text-[#102D1F]">1</span>
              </div>
              <h3 className="text-xl font-bold text-[#102D1F] mb-3">
                Place Order
              </h3>
              <p className="text-[#102D1F] opacity-80">
                Select services and schedule pickup at your convenience.
              </p>
            </div>

            {/* Step 2 - Laundry Processing */}
            <div className="bg-white rounded-2xl p-8 text-center hover:shadow-lg transition">
              <div className="w-20 h-20 bg-[#B1CBC9] rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl font-bold text-[#102D1F]">2</span>
              </div>
              <h3 className="text-xl font-bold text-[#102D1F] mb-3">
                Laundry Processing
              </h3>
              <p className="text-[#102D1F] opacity-80">
                Our partner laundries handle your items efficiently and
                professionally.
              </p>
            </div>

            {/* Step 3 - Delivery */}
            <div className="bg-white rounded-2xl p-8 text-center hover:shadow-lg transition">
              <div className="w-20 h-20 bg-[#B1CBC9] rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl font-bold text-[#102D1F]">3</span>
              </div>
              <h3 className="text-xl font-bold text-[#102D1F] mb-3">
                Delivery
              </h3>
              <p className="text-[#102D1F] opacity-80">
                Driver delivers fresh laundry to your doorstep. Pay the
                remaining balance.
              </p>
            </div>

            {/* Step 4 - Rate & Review */}
            <div className="bg-white rounded-2xl p-8 text-center hover:shadow-lg transition">
              <div className="w-20 h-20 bg-[#B1CBC9] rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl font-bold text-[#102D1F]">4</span>
              </div>
              <h3 className="text-xl font-bold text-[#102D1F] mb-3">
                Rate & Review
              </h3>
              <p className="text-[#102D1F] opacity-80">
                Share your feedback to help us maintain high service quality.
              </p>
            </div>
          </div>
        </div>
      </section>
      {/* FOOTER */}
      <footer className="bg-[#fefefe] py-8">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Brand */}
            <div className="text-[#102D1F]">
              <h3 className="text-2xl font-bold font-[Changa_One]">
                Laundrify
              </h3>
            </div>

            {/* Links */}
            <div className="flex gap-8 text-[#102D1F]">
              <a href="#" className="hover:opacity-70 transition">
                About
              </a>
              <a href="#" className="hover:opacity-70 transition">
                Services
              </a>
              <a href="#" className="hover:opacity-70 transition">
                Contact
              </a>
              <a href="#" className="hover:opacity-70 transition">
                Privacy
              </a>
            </div>
          </div>

          {/* Copyright */}
          <div className="mt-6 pt-6 border-t border-[#102D1F] border-opacity-20 text-center">
            <p className="text-[#102D1F] text-sm">
              © 2024 Laundrify. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
