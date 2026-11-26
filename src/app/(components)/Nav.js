"use client";
import Link from "next/link";
import React, { useState } from "react";
import { Palette_Mosaic } from "next/font/google"; // Import optimized Google font

// Configure the font
const paletteMosaic = Palette_Mosaic({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const Nav = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex items-center justify-between p-4 flex-wrap bg-skin-base text-skin-base">
      <Link
        href="/"
        className="text-2xl font-extrabold font-palette-mosaic"
      >
        Drinks Food<span className="font-light text-3xl"> Life</span>
      </Link>
      {/* Burger Menu */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls="site-nav-links"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        className="flex flex-col cursor-pointer w-8 h-8 justify-around items-center md:hidden bg-transparent border-0 p-0 text-current focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <span
          className={`block w-8 h-[3px] bg-current transition-transform ${
            isOpen ? "rotate-45 translate-y-2" : ""
          }`}
        ></span>
        <span
          className={`block w-8 h-[3px] bg-current transition-opacity ${
            isOpen ? "opacity-0" : ""
          }`}
        ></span>
        <span
          className={`block w-8 h-[3px] bg-current transition-transform ${
            isOpen ? "-rotate-45 -translate-y-2" : ""
          }`}
        ></span>
      </button>
      {/* Navigation Links. Hidden (not just collapsed) when closed, so keyboard
          focus cannot land on links the user cannot see. */}
      <div
        id="site-nav-links"
        className={`${
          isOpen ? "flex" : "hidden"
        } flex-col items-center justify-between w-full mt-4 md:flex md:flex-row md:mt-0 md:w-auto`}
      >
        <Link
          href="/subscribe"
          className="py-2 px-4 text-center text-current text-lg hover:text-yellow-500 transition-colors"
        >
          Subscribe
        </Link>
        <Link
          href="/about"
          className="py-2 px-4 text-center text-current text-lg hover:text-yellow-500 transition-colors"
        >
          About
        </Link>
      </div>
    </div>
  );
};

export default Nav;
