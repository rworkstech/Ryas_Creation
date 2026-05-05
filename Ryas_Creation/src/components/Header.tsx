import React from 'react'
import { NavLink, Link } from 'react-router-dom'
import { BiShoppingBag } from 'react-icons/bi'
import '../css/Header.css'

function Header(): React.JSX.Element {
    return (
        <section className='background'>
            <header className="site-header">
                <div className="container header-inner">
                    <Link className="logo" to="/" aria-label="Ryas Creation">
                        <img src="/assets/logosample.avif" alt="Ryas Creation logo" className='logo'/>
                    </Link>
                    <nav className="main-nav">
                        <ul>
                            <li><NavLink to="/" end className={({isActive}) => isActive ? 'active' : undefined}>Home</NavLink></li>
                            <li><NavLink to="/shop-custom-gifts" className={({isActive}) => isActive ? 'active' : undefined}>Shop</NavLink></li>
                            <li><NavLink to="/aboutpersonalized-items" className={({isActive}) => isActive ? 'active' : undefined}>About</NavLink></li>
                            <li><NavLink to="/contact" className={({isActive}) => isActive ? 'active' : undefined}>Contact</NavLink></li>
                            <li><NavLink to="/refund-policy" className={({isActive}) => isActive ? 'active' : undefined}>Refund policy</NavLink></li>
                            <li><NavLink to="/privacy-policy" className={({isActive}) => isActive ? 'active' : undefined}>Privacy policy</NavLink></li>
                        </ul>
                    </nav>
                    <Link className="cart-button" to="/cart" aria-label="Go to cart">
                        <BiShoppingBag className="cart-icon" aria-hidden="true" size={30}/>
                    </Link>
                </div>
            </header>
        </section>
    )
}

export default Header