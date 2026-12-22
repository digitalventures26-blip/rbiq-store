import User from './User.js';
import Category from './Category.js';
import Product from './Product.js';
import Review from './Review.js';
import Address from './Address.js';
import Cart from './Cart.js';
import Order from './Order.js';
import Payment from './Payment.js';
import WebhookEvent from './WebhookEvent.js';
import Settings from './Settings.js';
import Coupon from './Coupon.js';
import Wishlist from './Wishlist.js';
import Post from './Post.js';
import Page from './Page.js';
import ContactMessage from './ContactMessage.js';

export const models = { User, Category, Product, Review, Address, Cart, Order, Payment, WebhookEvent, Settings, Coupon, Wishlist, Post, Page, ContactMessage };

// Creates every collection and index up front (so a missing unique index can't silently allow duplicates).
export const initModels = () => Promise.all(Object.values(models).map((m) => m.init()));