import React from 'react'
import '../css/Header.css'

function Header(): React.JSX.Element {
    return (
        <section className='background'>
            <header className="site-header">
                <div className="container header-inner">
                    <a className="logo" href="/" aria-label="Ryas Creation">
                        <img src="/assets/logosample.avif" alt="Ryas Creation logo" style={{ height: 48 }} />
                    </a>
                    <nav className="main-nav">
                        <ul>
                            <li><a href="/">Home</a></li>
                            <li><a href="/shop-custom-gifts">Shop</a></li>
                            <li><a href="/aboutpersonalized-items">About</a></li>
                            <li><a href="/contact">Contact</a></li>
                            <li><a href="/refund-policy">Refund policy</a></li>
                            <li><a href="/privacy-policy">Privacy policy</a></li>
                        </ul>
                    </nav>
                    <a className="cart-button" href="/cart" aria-label="Go to cart">Cart</a>
                </div>
            </header>
        </section>
    )
}

export default Header