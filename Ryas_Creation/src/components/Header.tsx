import React, { useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { BiShoppingBag, BiMenu, BiX } from 'react-icons/bi'
import '../css/Header.css'

const links = [
    { to: '/', label: 'Home', end: true },
    { to: '/shop', label: 'Shop' },
    { to: '/aboutpersonalized-items', label: 'About' },
    { to: '/contact', label: 'Contact' },
    { to: '/refund-policy', label: 'Refund policy' },
    { to: '/privacy-policy', label: 'Privacy policy' },
]

function Header(): React.JSX.Element {
    const { pathname } = useLocation()
    // Remember which page the mobile menu was opened on, so it closes itself after navigating
    const [openOn, setOpenOn] = useState<string | null>(null)
    const open = openOn === pathname

    return (
        <header className="site-header">
            <div className="container header-inner">
                <Link className="logo" to="/" aria-label="Ryas Creation home">
                    <img src="/assets/site/logo-trim.png" alt="Ryas Creation logo" />
                </Link>

                <nav className={`main-nav${open ? ' is-open' : ''}`} id="main-nav">
                    <ul>
                        {links.map((l) => (
                            <li key={l.to}>
                                <NavLink to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : undefined)}>
                                    {l.label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="header-actions">
                    <Link className="cart-button" to="/cart" aria-label="Go to cart">
                        <BiShoppingBag aria-hidden="true" size={24} />
                    </Link>
                    <button
                        className="menu-toggle"
                        aria-label={open ? 'Close menu' : 'Open menu'}
                        aria-expanded={open}
                        aria-controls="main-nav"
                        onClick={() => setOpenOn(open ? null : pathname)}
                    >
                        {open ? <BiX size={26} /> : <BiMenu size={26} />}
                    </button>
                </div>
            </div>
        </header>
    )
}

export default Header
