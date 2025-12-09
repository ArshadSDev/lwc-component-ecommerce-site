import { LightningElement, api, track } from 'lwc';

export default class HottopicEyebrow extends LightningElement {
    @api interval = 3000; // milliseconds
    @api items = [
        { id: '1', text: 'BOGO $10 Hoodies & Sweaters*', href: '/black-friday/buy-one-get-one-10-hoodies-and-sweaters/', title: 'Shop Now', linkLabel: 'Shop Now' },
        { id: '2', text: 'Free Shipping on orders $50+', href: '/shipping', title: 'Shipping', linkLabel: 'Learn More' },
        { id: '3', text: 'New Arrivals - Check out the latest styles', href: '/new', title: 'New Arrivals', linkLabel: 'Shop New' }
    ];

    @track activeIndex = 0;
    timer = null;

    connectedCallback() {
        // ensure items is an array
        if (!Array.isArray(this.items)) {
            this.items = [];
        }
        this.startAutoplay();
    }

    disconnectedCallback() {
        this.stopAutoplay();
    }

    get itemsToShow() {
        // prepare items with hidden attribute for accessibility
        return this.items.map((it, idx) => ({ ...it, hidden: idx === this.activeIndex ? 'false' : 'true' }));
    }

    startAutoplay() {
        this.stopAutoplay();
        this.timer = window.setInterval(() => {
            this.next();
        }, this.interval);
    }

    stopAutoplay() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    next() {
        this.activeIndex = (this.activeIndex + 1) % this.items.length;
        this.requestUpdateTrack();
    }

    prev() {
        this.activeIndex = (this.activeIndex - 1 + this.items.length) % this.items.length;
        this.requestUpdateTrack();
    }

    requestUpdateTrack() {
        // trigger re-render
        this.template.querySelectorAll('.carousel-item').forEach((el, idx) => {
            if (idx === this.activeIndex) {
                el.classList.add('active');
                el.removeAttribute('aria-hidden');
            } else {
                el.classList.remove('active');
                el.setAttribute('aria-hidden', 'true');
            }
        });
    }
}
