import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import FooterLogoImg from "../../assets/plc/img3.jpg";
import { BackendUrl } from "../../BackendUrl";

const Footer = () => {
  const [contactNumber, setContactNumber] = useState("");

  useEffect(() => {
    fetch(`${BackendUrl}/api/contact/`)
      .then((res) => res.json())
      .then((data) => {
        console.log("API response:", data); // 👈 check this in browser console

        // Handle different possible response formats
        if (data?.contact_number) {
          setContactNumber(data.contact_number);
        } else if (Array.isArray(data) && data[0]?.contact_number) {
          setContactNumber(data[0].contact_number);
        } else if (data?.data?.contact_number) {
          setContactNumber(data.data.contact_number);
        } else {
          console.warn("No contact number found in API response");
        }
      })
      .catch((err) => {
        console.error("Failed to fetch contact number", err);
      });
  }, []);

  return (
    <>
      <footer className="bg-black text-white lg:grid lg:grid-cols-5">
        <div className="relative block h-32 lg:col-span-2 lg:h-full">
          <img
            src={FooterLogoImg}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-70"
          />
        </div>

        <div className="px-4 py-16 sm:px-6 lg:col-span-3 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div>
              {/* Call us section */}
              <p>
                <span className="text-xs tracking-wide text-gray-300 uppercase">
                  Call us
                </span>

                <a
                  href={`tel:${contactNumber || "+94769770470"}`}
                  className="block text-2xl font-medium hover:opacity-75 sm:text-3xl"
                >
                  {contactNumber || "+94 76 977 0470"}
                </a>
              </p>

              {/* Social Links */}
              <ul className="mt-8 flex gap-6">
                {/* Facebook */}
                <li>
                  <a
                    href="#"
                    rel="noreferrer"
                    target="_blank"
                    className="text-white transition hover:opacity-75"
                  >
                    <span className="sr-only">Facebook</span>
                    <svg
                      className="size-6"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </a>
                </li>
                {/* Add your other socials (Instagram, Twitter, etc.) here */}
              </ul>

              {/* Quick Links */}
              <div className="mt-8">
                <p className="font-medium">Quick Links</p>
                <ul className="mt-4 space-y-3 text-sm text-gray-300">
                  <li>
                    <Link to="/" className="transition hover:opacity-75">
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link to="/Service" className="transition hover:opacity-75">
                      Service
                    </Link>
                  </li>
                  <li>
                    <Link to="/Blog" className="transition hover:opacity-75">
                      Blog
                    </Link>
                  </li>
                  <li>
                    <Link to="/Gellery" className="transition hover:opacity-75">
                      Gallery
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Footer bottom */}
          <div className="mt-12 border-t border-gray-800 pt-12">
            <div className="sm:flex sm:items-center sm:justify-between">
              <ul className="flex flex-wrap gap-4 text-xs text-gray-400">
                <li>
                  <a href="#" className="transition hover:opacity-75">
                    Terms & Conditions
                  </a>
                </li>
                <li>
                  <a href="#" className="transition hover:opacity-75">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="transition hover:opacity-75">
                    Cookies
                  </a>
                </li>
              </ul>

              <p className="mt-8 text-xs text-gray-400 sm:mt-0">
                &copy; {new Date().getFullYear()}. R-Tech Solutions. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
