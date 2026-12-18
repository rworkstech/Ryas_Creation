import React, { useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { BiShoppingBag, BiMenu, BiX } from 'react-icons/bi'
import '../css/Header.css'
import { PATHS } from '../site'
import { useBag } from '../cart/cartContext'

const links = [
    { to: PATHS.home, label: 'Home', end: true },
    { to: PATHS.shop, label: 'Shop' },
    { to: PATHS.about, label: 'About' },
    { to: PATHS.contact, label: 'Contact' },
    { to: PATHS.refund, label: 'Refund policy' },
    { to: PATHS.privacy, label: 'Privacy policy' },
]

function Header(): React.JSX.Element {
    const { pathname } = useLocation()
    const { count } = useBag()
    // Remember which page the mobile menu was opened on, so it closes itself after navigating
    const [openOn, setOpenOn] = useState<string | null>(null)
    const open = openOn === pathname

    return (
        <header className="site-header">
            <div className="container header-inner">
                <Link className="logo" to={PATHS.home} aria-label="Ryas Creation home">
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
                    <Link
                        className="cart-button"
                        to={PATHS.cart}
                        aria-label={count ? `Shopping bag, ${count} item${count === 1 ? '' : 's'}` : 'Shopping bag'}
                    >
                        <BiShoppingBag aria-hidden="true" size={24} />
                        {count > 0 && (
                            <span className="bag-count" key={count}>
                                {count > 99 ? '99+' : count}
                            </span>
                        )}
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
