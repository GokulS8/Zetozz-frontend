// app/about/page.js

"use client";

import { useState, useEffect } from "react";
import {
    FiHeart,
    FiTruck,
    FiShield,
    FiRefreshCw,
    FiStar,
    FiUsers,
    FiAward,
    FiGlobe,
    FiTrendingUp,
    FiSmile,
    FiCheckCircle,
    FiMail,
    FiPhone,
    FiMapPin,
    FiArrowRight,
    FiShoppingBag,
    FiClock,
    FiMessageCircle,
    FiThumbsUp,
    FiBriefcase,
    FiTarget,
    FiEye,
    FiLayers,
    FiZap,
    FiChevronRight
} from "react-icons/fi";

export default function AboutPage() {
    const [animatedCounts, setAnimatedCounts] = useState({
        customers: 0,
        products: 0,
        orders: 0,
        satisfaction: 0
    });

    const stats = [
        { id: 'customers', label: 'Happy Customers', value: 50000, icon: FiUsers, suffix: '+' },
        { id: 'products', label: 'Products', value: 1000, icon: FiShoppingBag, suffix: '+' },
        { id: 'orders', label: 'Orders Delivered', value: 25000, icon: FiTruck, suffix: '+' },
        { id: 'satisfaction', label: 'Satisfaction Rate', value: 98, icon: FiStar, suffix: '%' }
    ];

    useEffect(() => {
        const animateNumbers = () => {
            stats.forEach((stat) => {
                const target = stat.value;
                const duration = 2000;
                const steps = 60;
                const increment = target / steps;
                let current = 0;
                let step = 0;

                const timer = setInterval(() => {
                    step++;
                    current += increment;
                    if (step >= steps) {
                        current = target;
                        clearInterval(timer);
                    }
                    setAnimatedCounts(prev => ({
                        ...prev,
                        [stat.id]: Math.floor(current)
                    }));
                }, duration / steps);
            });
        };

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    animateNumbers();
                }
            },
            { threshold: 0.3 }
        );

        const statsSection = document.getElementById('stats-section');
        if (statsSection) {
            observer.observe(statsSection);
        }

        return () => observer.disconnect();
    }, []);

    const coreValues = [
        {
            icon: FiHeart,
            title: "Customer First",
            description: "We prioritize our customers' needs and satisfaction above everything else."
        },
        {
            icon: FiShield,
            title: "Trust & Transparency",
            description: "We believe in honest communication and transparent business practices."
        },
        {
            icon: FiZap,
            title: "Innovation",
            description: "We constantly innovate to bring you the best products and services."
        },
        {
            icon: FiUsers,
            title: "Community",
            description: "We build a strong community of happy customers and trusted partners."
        }
    ];

    const milestones = [
        {
            year: '2023',
            title: 'The Beginning',
            description: 'Zetozz was founded with a vision to revolutionize online shopping.',
            icon: FiTarget
        },
        {
            year: '2024',
            title: 'First 10K Customers',
            description: 'Reached 10,000 happy customers across India.',
            icon: FiUsers
        },
        {
            year: '2025',
            title: 'Expansion',
            description: 'Expanded product range to 1000+ premium products.',
            icon: FiLayers
        },
        {
            year: '2026',
            title: 'The Future',
            description: 'Continuing to grow and serve millions of customers.',
            icon: FiTrendingUp
        }
    ];

    const teamMembers = [
        {
            name: 'Arjun Sharma',
            role: 'Founder & CEO',
            bio: 'Visionary leader with 15+ years of e-commerce experience.',
            initial: 'AS'
        },
        {
            name: 'Priya Patel',
            role: 'Head of Operations',
            bio: 'Operations expert ensuring seamless delivery experiences.',
            initial: 'PP'
        },
        {
            name: 'Rahul Verma',
            role: 'Product Lead',
            bio: 'Passionate about curating the best products for our customers.',
            initial: 'RV'
        },
        {
            name: 'Sneha Reddy',
            role: 'Customer Experience',
            bio: 'Dedicated to making every customer interaction delightful.',
            initial: 'SR'
        }
    ];

    const benefits = [
        {
            icon: FiTruck,
            title: "Free & Fast Delivery",
            description: "Free delivery on orders above ₹500 with quick shipping"
        },
        {
            icon: FiShield,
            title: "Secure Shopping",
            description: "100% secure payments and protected transactions"
        },
        {
            icon: FiRefreshCw,
            title: "Easy Returns",
            description: "Hassle-free returns within 7 days of delivery"
        },
        {
            icon: FiAward,
            title: "Premium Quality",
            description: "Curated selection of high-quality products"
        },
        {
            icon: FiClock,
            title: "24/7 Support",
            description: "Round-the-clock customer service assistance"
        },
        {
            icon: FiSmile,
            title: "Satisfaction Guaranteed",
            description: "Your happiness is our top priority"
        }
    ];

    return (
        <div className="min-h-screen bg-[var(--bg)]">
            {/* ===== HERO SECTION ===== */}
            <section className="relative bg-gradient-to-br from-[var(--primary)] via-[var(--primary-dark)] to-[var(--sage)] text-white overflow-hidden">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="absolute top-0 right-0 w-1/2 h-full bg-white/5 rounded-l-full transform translate-x-1/4"></div>
                <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-white/5 rounded-r-full transform -translate-x-1/4"></div>
                
                <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-2 text-sm font-medium mb-6">
                                <FiHeart className="animate-pulse" />
                                <span>Built with Love</span>
                            </div>
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                                We're on a Mission to{' '}
                                <span className="text-[var(--rose)]">Revolutionize</span>{' '}
                                Your Shopping Experience
                            </h1>
                            <p className="text-lg md:text-xl text-white/90 mb-8 max-w-xl">
                                At Zetozz, we believe in making premium products accessible to everyone. 
                                We curate the best, deliver with care, and always put you first.
                            </p>
                            <div className="flex flex-wrap gap-4">
                                <a 
                                    href="#story" 
                                    className="px-8 py-3 bg-white text-[var(--primary)] rounded-xl font-semibold hover:shadow-xl transition-all hover:scale-105"
                                >
                                    Our Story
                                </a>
                                <a 
                                    href="/products" 
                                    className="px-8 py-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl font-semibold hover:bg-white/30 transition-all"
                                >
                                    Shop Now
                                </a>
                            </div>
                        </div>
                        <div className="hidden lg:block relative">
                            <div className="relative w-full h-80 bg-white/10 rounded-2xl backdrop-blur-sm p-6 flex items-center justify-center border border-white/20">
                                <div className="text-center">
                                    <FiShoppingBag className="text-8xl mx-auto mb-4 text-white/70" />
                                    <p className="text-white/70 font-medium">Your Trusted Shopping Partner</p>
                                </div>
                                <div className="absolute -top-4 -right-4 bg-[var(--rose)] rounded-xl p-3 animate-bounce">
                                    <FiStar className="text-white text-xl" />
                                </div>
                                <div className="absolute -bottom-4 -left-4 bg-white/20 backdrop-blur-sm rounded-xl p-3 animate-pulse">
                                    <FiTruck className="text-white text-xl" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== STATS SECTION ===== */}
            <section id="stats-section" className="py-16 bg-[var(--bg)]">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {stats.map((stat) => {
                            const Icon = stat.icon;
                            return (
                                <div
                                    key={stat.id}
                                    className="bg-[var(--surface)] rounded-2xl p-6 text-center shadow-sm border border-[var(--line)] hover:shadow-md transition-all hover:-translate-y-1"
                                >
                                    <div className="w-12 h-12 bg-[var(--primary)]/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                                        <Icon className="text-[var(--primary)] text-2xl" />
                                    </div>
                                    <p className="text-3xl font-bold text-[var(--text)]">
                                        {animatedCounts[stat.id] || 0}
                                        {stat.suffix}
                                    </p>
                                    <p className="text-sm text-[var(--muted)]">{stat.label}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ===== STORY & MISSION SECTION ===== */}
            <section id="story" className="py-20 bg-[var(--surface)]">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <span className="text-[var(--primary)] font-semibold text-sm uppercase tracking-wider">Our Story</span>
                            <h2 className="text-3xl md:text-4xl font-bold text-[var(--text)] mt-2 mb-6">
                                From a Dream to a{' '}
                                <span className="text-[var(--primary)]">Thriving Community</span>
                            </h2>
                            <p className="text-[var(--text)]/80 leading-relaxed mb-4">
                                Zetozz was born from a simple idea: shopping should be joyful, not stressful. 
                                We noticed that finding quality products at fair prices was becoming increasingly 
                                difficult, so we decided to change that.
                            </p>
                            <p className="text-[var(--text)]/80 leading-relaxed mb-6">
                                Today, we're proud to serve thousands of happy customers across the country, 
                                offering a curated selection of premium products that we've personally vetted 
                                for quality and value.
                            </p>
                            <div className="flex flex-wrap gap-4">
                                <div className="flex items-center gap-2">
                                    <FiCheckCircle className="text-[var(--primary)]" />
                                    <span className="text-sm text-[var(--text)]">100% Quality Guaranteed</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <FiCheckCircle className="text-[var(--primary)]" />
                                    <span className="text-sm text-[var(--text)]">Trusted by 50K+ Customers</span>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-4">
                                <div className="bg-[var(--bg)] rounded-2xl p-6 border border-[var(--line)] hover:border-[var(--primary)]/30 transition-all">
                                    <FiEye className="text-[var(--primary)] text-3xl mb-3" />
                                    <h3 className="font-semibold text-[var(--text)]">Our Vision</h3>
                                    <p className="text-sm text-[var(--muted)]">To become India's most trusted online shopping destination.</p>
                                </div>
                                <div className="bg-[var(--bg)] rounded-2xl p-6 border border-[var(--line)] hover:border-[var(--primary)]/30 transition-all">
                                    <FiTarget className="text-[var(--primary)] text-3xl mb-3" />
                                    <h3 className="font-semibold text-[var(--text)]">Our Mission</h3>
                                    <p className="text-sm text-[var(--muted)]">Making premium products accessible and affordable for everyone.</p>
                                </div>
                            </div>
                            <div className="space-y-4 mt-8">
                                <div className="bg-[var(--bg)] rounded-2xl p-6 border border-[var(--line)] hover:border-[var(--primary)]/30 transition-all">
                                    <FiHeart className="text-[var(--primary)] text-3xl mb-3" />
                                    <h3 className="font-semibold text-[var(--text)]">Our Values</h3>
                                    <p className="text-sm text-[var(--muted)]">Integrity, transparency, and customer-centricity in everything we do.</p>
                                </div>
                                <div className="bg-[var(--bg)] rounded-2xl p-6 border border-[var(--line)] hover:border-[var(--primary)]/30 transition-all">
                                    <FiTrendingUp className="text-[var(--primary)] text-3xl mb-3" />
                                    <h3 className="font-semibold text-[var(--text)]">Our Promise</h3>
                                    <p className="text-sm text-[var(--muted)]">Quality products, secure delivery, and exceptional customer service.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== CORE VALUES ===== */}
            <section className="py-20 bg-[var(--bg)]">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-12">
                        <span className="text-[var(--primary)] font-semibold text-sm uppercase tracking-wider">Core Values</span>
                        <h2 className="text-3xl md:text-4xl font-bold text-[var(--text)] mt-2">
                            What Drives Us Every Day
                        </h2>
                        <p className="text-[var(--muted)] mt-4 max-w-2xl mx-auto">
                            Our values are the foundation of everything we do at Zetozz.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {coreValues.map((value, index) => {
                            const Icon = value.icon;
                            return (
                                <div
                                    key={index}
                                    className="bg-[var(--surface)] rounded-2xl p-6 text-center border border-[var(--line)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
                                >
                                    <div className="w-16 h-16 bg-[var(--primary)]/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-[var(--primary)] transition-all">
                                        <Icon className="text-[var(--primary)] text-3xl group-hover:text-white transition-all" />
                                    </div>
                                    <h3 className="font-semibold text-[var(--text)] text-lg mb-2">{value.title}</h3>
                                    <p className="text-sm text-[var(--muted)]">{value.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ===== TIMELINE ===== */}
            <section className="py-20 bg-[var(--surface)]">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-12">
                        <span className="text-[var(--primary)] font-semibold text-sm uppercase tracking-wider">Our Journey</span>
                        <h2 className="text-3xl md:text-4xl font-bold text-[var(--text)] mt-2">
                            Milestones That Shaped Us
                        </h2>
                    </div>
                    <div className="relative">
                        <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-[var(--line)] hidden md:block"></div>
                        <div className="space-y-8 md:space-y-0">
                            {milestones.map((milestone, index) => {
                                const Icon = milestone.icon;
                                const isLeft = index % 2 === 0;
                                return (
                                    <div
                                        key={index}
                                        className={`md:flex items-center ${isLeft ? 'md:flex-row' : 'md:flex-row-reverse'} gap-8`}
                                    >
                                        <div className={`md:w-1/2 ${isLeft ? 'md:text-right' : 'md:text-left'} p-6`}>
                                            <div className="bg-[var(--bg)] rounded-2xl p-6 border border-[var(--line)] hover:shadow-xl hover:border-[var(--primary)]/30 transition-all">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-xl flex items-center justify-center">
                                                        <Icon className="text-[var(--primary)] text-xl" />
                                                    </div>
                                                    <span className="text-[var(--primary)] font-bold">{milestone.year}</span>
                                                </div>
                                                <h3 className="font-semibold text-[var(--text)] text-lg">{milestone.title}</h3>
                                                <p className="text-sm text-[var(--muted)]">{milestone.description}</p>
                                            </div>
                                        </div>
                                        <div className="hidden md:flex items-center justify-center w-12 h-12 bg-[var(--primary)] rounded-full text-white font-bold z-10">
                                            {index + 1}
                                        </div>
                                        <div className="md:w-1/2"></div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== WHY CHOOSE US ===== */}
            <section className="py-20 bg-[var(--bg)]">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-12">
                        <span className="text-[var(--primary)] font-semibold text-sm uppercase tracking-wider">Why Choose Us</span>
                        <h2 className="text-3xl md:text-4xl font-bold text-[var(--text)] mt-2">
                            What Makes Zetozz Special
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {benefits.map((benefit, index) => {
                            const Icon = benefit.icon;
                            return (
                                <div
                                    key={index}
                                    className="bg-[var(--surface)] rounded-2xl p-6 text-center border border-[var(--line)] hover:shadow-xl hover:-translate-y-1 transition-all group"
                                >
                                    <div className="w-16 h-16 bg-[var(--primary)]/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-[var(--primary)] transition-all">
                                        <Icon className="text-[var(--primary)] text-3xl group-hover:text-white transition-all" />
                                    </div>
                                    <h3 className="font-semibold text-[var(--text)] text-lg mb-2">{benefit.title}</h3>
                                    <p className="text-sm text-[var(--muted)]">{benefit.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ===== TEAM SECTION ===== */}
            <section className="py-20 bg-[var(--surface)]">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-12">
                        <span className="text-[var(--primary)] font-semibold text-sm uppercase tracking-wider">Our Team</span>
                        <h2 className="text-3xl md:text-4xl font-bold text-[var(--text)] mt-2">
                            The People Behind Zetozz
                        </h2>
                        <p className="text-[var(--muted)] mt-4 max-w-2xl mx-auto">
                            Meet the passionate individuals working tirelessly to make your shopping experience exceptional.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {teamMembers.map((member, index) => (
                            <div
                                key={index}
                                className="bg-[var(--bg)] rounded-2xl p-6 text-center border border-[var(--line)] hover:shadow-xl hover:-translate-y-1 transition-all"
                            >
                                <div className="w-24 h-24 rounded-full bg-[var(--primary)]/10 flex items-center justify-center mx-auto mb-4">
                                    <span className="text-3xl font-bold text-[var(--primary)]">
                                        {member.initial}
                                    </span>
                                </div>
                                <h3 className="font-semibold text-[var(--text)]">{member.name}</h3>
                                <p className="text-sm text-[var(--primary)] font-medium">{member.role}</p>
                                <p className="text-xs text-[var(--muted)] mt-2">{member.bio}</p>
                                <div className="flex justify-center gap-3 mt-4">
                                    <a href="#" className="text-[var(--muted)] hover:text-[var(--primary)] transition-all">
                                        <FiMessageCircle size={16} />
                                    </a>
                                    <a href="#" className="text-[var(--muted)] hover:text-[var(--primary)] transition-all">
                                        <FiThumbsUp size={16} />
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===== TESTIMONIAL SECTION ===== */}
            <section className="py-20 bg-[var(--primary)] text-white">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-2 text-sm font-medium mb-6">
                        <FiStar className="text-[var(--rose)]" />
                        <span>Trusted by Thousands</span>
                    </div>
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">
                        What Our Customers Say
                    </h2>
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                        <div className="flex justify-center gap-1 text-[var(--rose)] text-2xl mb-4">
                            <FiStar /><FiStar /><FiStar /><FiStar /><FiStar />
                        </div>
                        <p className="text-lg md:text-xl leading-relaxed mb-6">
                            "Zetozz has completely transformed my shopping experience. 
                            The product quality is exceptional, and their customer service 
                            is truly world-class. I can't recommend them enough!"
                        </p>
                        <div className="flex items-center justify-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                                <span className="font-bold">AR</span>
                            </div>
                            <div className="text-left">
                                <p className="font-semibold">Ananya Reddy</p>
                                <p className="text-sm text-white/70">Loyal Customer since 2024</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== CTA SECTION ===== */}
            <section className="py-20 bg-[var(--bg)]">
                <div className="max-w-4xl mx-auto px-4">
                    <div className="bg-[var(--surface)] rounded-3xl p-8 md:p-12 text-center border border-[var(--line)] shadow-sm">
                        <h2 className="text-3xl font-bold text-[var(--text)] mb-4">
                            Ready to Experience the <span className="text-[var(--primary)]">Zetozz</span> Difference?
                        </h2>
                        <p className="text-[var(--muted)] mb-8 max-w-2xl mx-auto">
                            Join thousands of happy customers who trust Zetozz for their premium shopping needs.
                        </p>
                        <div className="flex flex-wrap justify-center gap-4">
                            <a 
                                href="/products" 
                                className="px-8 py-3 bg-[var(--primary)] text-white rounded-xl font-semibold hover:shadow-xl hover:scale-105 transition-all"
                            >
                                Start Shopping
                            </a>
                            <a 
                                href="/contact" 
                                className="px-8 py-3 bg-[var(--bg)] text-[var(--text)] rounded-xl font-semibold border border-[var(--line)] hover:bg-[var(--secondary-bg)] transition-all"
                            >
                                Contact Us
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}   