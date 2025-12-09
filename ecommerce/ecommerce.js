import { LightningElement, track, wire } from 'lwc';
import getProducts from '@salesforce/apex/SimpleEcommerceController.getProducts';
import placeOrder from '@salesforce/apex/SimpleEcommerceController.placeOrder';

export default class SimpleEcommerce extends LightningElement {
    @track products;
    @track message = '';
    quantities = {};

    @wire(getProducts)
    wiredProducts({ data, error }) {
        if (data) {
            this.products = data;
        } else if (error) {
            console.error('Error loading products:', error);
        }
    }

    handleQtyChange(event) {
        this.quantities[event.target.dataset.id] = event.target.value;
    }

    orderProduct(event) {
        const productId = event.target.dataset.id;
        const qty = this.quantities[productId] || 1;

        placeOrder({ productId: productId, quantity: parseInt(qty) })
            .then(result => {
                // ✅ result comes from Apex "return"
                this.message = result;
                console.log('Result:', result);
            })
            .catch(error => {
                console.error('Error:', error);
                this.message = 'Error: ' + error.body.message;
            });
    }
}