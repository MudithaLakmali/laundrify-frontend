import Image from "next/image";
import Link from "next/link";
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
              <Link href="/signup">
                <button className="px-6 py-3 bg-[#102D1F] text-white rounded-lg font-medium hover:opacity-90 transition">
                  Get Started
                </button>
              </Link>

              <Link href="/login">
                <button className="px-6 py-3 border-2 border-[#143F62] text-[#102D1F] rounded-lg font-medium hover:bg-[#102D1F] hover:text-white transition">
                  Login
                </button>
              </Link>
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

      {/* HOW IT WORKS SECTION - Minimalistic */}
      <section className="bg-[#B1CBC9] py-2 px-6 pb-15">
        <div className="max-w-6xl mx-auto text-center  ">
          <h2 className="text-4xl font-bold text-[#0F2D20] mb-20 font-[Changa_One]">
            How It Works
          </h2>

          {/* Steps Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Step 1 - Place Order */}
            <div className="flex flex-col items-center gap-4">
              <Shirt className="w-12 h-12 text-[#0F2D20]" />
              <h3 className="text-xl font-semibold text-[#0F2D20]">
                Place Order
              </h3>
              <p className="text-[#0F2D20] opacity-80 text-center text-sm">
                Select services and schedule pickup at your convenience.
              </p>
            </div>

            {/* Step 2 - Laundry Processing */}
            <div className="flex flex-col items-center gap-4">
              <Smartphone className="w-12 h-12 text-[#0F2D20]" />
              <h3 className="text-xl font-semibold text-[#0F2D20]">
                Laundry Processing
              </h3>
              <p className="text-[#0F2D20] opacity-80 text-center text-sm">
                Our partner laundries handle your items efficiently.
              </p>
            </div>

            {/* Step 3 - Delivery */}
            <div className="flex flex-col items-center gap-4">
              <Truck className="w-12 h-12 text-[#0F2D20]" />
              <h3 className="text-xl font-semibold text-[#0F2D20]">Delivery</h3>
              <p className="text-[#0F2D20] opacity-80 text-center text-sm">
                Driver delivers fresh laundry to your doorstep.
              </p>
            </div>

            {/* Step 4 - Rate & Review */}
            <div className="flex flex-col items-center gap-4">
              <Star className="w-12 h-12 text-[#0F2D20]" />
              <h3 className="text-xl font-semibold text-[#0F2D20]">
                Rate & Review
              </h3>
              <p className="text-[#0F2D20] opacity-80 text-center text-sm">
                Share your feedback to maintain high service quality.
              </p>
            </div>
          </div>
        </div>
      </section>
      {/* WHY CHOOSE US SECTION */}
      <section className="bg-[#B1CBC9] py-20 px-6">
        <div className="max-w-4xl mx-auto border-6 border border-[#0F2D20] p-15 rounded-2xl">
          <h2 className="text-4xl font-bold text-[#0F2D20] mb-6 text-center font-[Changa_One]">
            Why Choose Laundryfy?
          </h2>

          <ul className="list-disc list-inside text-[#0F2D20] text-lg space-y-4">
            <li>
              <span className="font-semibold">Fast & Reliable Service:</span>{" "}
              On-time laundry every time—so you never wait.
            </li>
            <li>
              <span className="font-semibold">
                Convenient Pickup & Delivery:
              </span>{" "}
              We come to you and drop off your fresh laundry at your doorstep.
            </li>
            <li>
              <span className="font-semibold">Affordable Pricing:</span> Quality
              laundry service without hurting your wallet.
            </li>
            <li>
              <span className="font-semibold">Eco-Friendly Cleaning:</span> Safe
              detergents and energy-efficient machines for a greener planet.
            </li>
            <li>
              <span className="font-semibold">Professional Care:</span> Clothes
              handled by experts, ensuring no stains or damage.
            </li>
            <li>
              <span className="font-semibold">Easy Online Booking:</span> Book
              your laundry in just a few clicks—simple and hassle-free.
            </li>
          </ul>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#8BB6B1] py-8">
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
