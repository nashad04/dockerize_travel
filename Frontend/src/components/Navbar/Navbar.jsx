"use client";

import { useState, useEffect } from "react";
import { NavLink, Link } from "react-router-dom";
import ResponsiveMenu from "./ResponsiveMenu";
import { HiMenuAlt3, HiMenuAlt1 } from "react-icons/hi";
import { BackendUrl } from "../../BackendUrl";
import axios from "axios";
import PropTypes from "prop-types";

export const NavbarLinks = [
	{
		name: "Home",
		link: "/",
	},
	{
		name: "Service",
		link: "/Service",
	},
	{
		name: "Blogs",
		link: "/Blog",
	},
	{
		name: "Gallery",
		link: "/Gallery",
	},
];

const Navbar = ({ showMenu, setShowMenu }) => {
	const [scrolled, setScrolled] = useState(false);

	// Track scroll position to add shadow
	useEffect(() => {
		const handleScroll = () => {
			if (window.scrollY > 10) {
				setScrolled(true);
			} else {
				setScrolled(false);
			}
		};

		window.addEventListener("scroll", handleScroll);
		return () => {
			window.removeEventListener("scroll", handleScroll);
		};
	}, []);

	const toggleMenu = () => {
		setShowMenu(!showMenu);
	};

	const [logo, setLogo] = useState(null);
	const getImageUrl = (img) => {
		if (!img) return "/placeholder.svg";
		const cleanPath = img.startsWith("/") ? img.substring(1) : img;
		return `${BackendUrl}/${cleanPath}`;
	};

	useEffect(() => {
		const fetchLogo = async () => {
			try {
				const response = await axios.get(`${BackendUrl}/api/front/`);
				const items = Array.isArray(response.data)
					? response.data
					: [response.data];
				const withLogo = items.find((it) => it && it.company_logo);
				setLogo(withLogo ? withLogo.company_logo : null);
			} catch (err) {
				console.error("Error fetching footer logo:", err);
			}
		};
		fetchLogo();
	}, []);
	return (
		<>
			<nav
				className={`fixed top-0 left-0 w-full h-[85px] z-50 bg-black/40 backdrop-blur-sm text-white transition-all duration-300 ${
					scrolled ? "shadow-lg shadow-black/50" : ""
				}text-xl font-bold`}
			>
				<div className="container py-4 sm:py-2">
					<div className="flex justify-between items-center">
						<div className="flex items-center gap-4 font-bold text-2xl px-2">
							<Link to={"/"} onClick={() => window.scrollTo(0, 0)}>
								<img
									src={logo ? getImageUrl(logo) : "/placeholder.svg"}
									alt="Company Logo"
									className="h-[60px] w-auto mx-auto"
								/>
							</Link>
						</div>
						<div className="hidden md:block flex-1">
							<ul className="flex justify-end items-center gap-5 mr-4">
								{NavbarLinks.map(({ name, link }) => (
									<li
										key={name}
										className="py-5 px-3 hover:text-primary transition-colors"
									>
										<NavLink
											to={link}
											className={({ isActive }) => (isActive ? "active" : "")}
										>
											{name}
										</NavLink>
									</li>
								))}
							</ul>
						</div>
						<div className="flex items-center gap-4 px-2">
							<div className="md:hidden block">
								{showMenu ? (
									<HiMenuAlt1
										onClick={toggleMenu}
										className="cursor-pointer transition-all"
										size={30}
									/>
								) : (
									<HiMenuAlt3
										onClick={toggleMenu}
										className="cursor-pointer transition-all"
										size={30}
									/>
								)}
							</div>
						</div>
					</div>
				</div>
				<ResponsiveMenu setShowMenu={setShowMenu} showMenu={showMenu} />
			</nav>
		</>
	);
};
Navbar.propTypes = {
	showMenu: PropTypes.bool.isRequired,
	setShowMenu: PropTypes.func.isRequired,
};

export default Navbar;
