import { LightningElement, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getProducts from '@salesforce/apex/ShoppingCardController.getProducts';
import createOrderAndItems from '@salesforce/apex/ShoppingCardController.createOrderAndItems';

import snowGlobeZero from '@salesforce/resourceUrl/snowGlobeZero';
import snowGlobeJack from '@salesforce/resourceUrl/snowGlobeJack';
import snowGlobeOogie from '@salesforce/resourceUrl/snowGlobeOogie';
import snowGlobeSally from '@salesforce/resourceUrl/snowGlobeSally';
import pumpkinPooh from '@salesforce/resourceUrl/pumpkinPooh';
import christmasTree from '@salesforce/resourceUrl/christmasTree';

const imageMap = {
    snowGlobeZero,
    snowGlobeJack,
    snowGlobeOogie,
    snowGlobeSally,
    pumpkinPooh,
    christmasTree
};

export default class ShoppingCard extends LightningElement {

    products = [];
    cartItems = [];
    isCartOpen = false;
    isOrderSuccessPopupOpen = false;
    orderDetails = null;

    // -----------------------------------------
    // LOAD PRODUCTS
    // -----------------------------------------
    @wire(getProducts)
    wiredProducts({ data, error }) {
        if (data) {
            this.products = data.map(prod => ({
                id: prod.Id,
                name: prod.Name,
                isOnSale: prod.Is_On_Sale__c,
                salePrice: prod.Sale_Price__c,
                originalPrice: prod.Original_Price__c,
                discountPercent: prod.Discount_Percent__c,
                price: prod.Sale_Price__c ? prod.Sale_Price__c : prod.Original_Price__c,
                imageUrl: imageMap[prod.Image_Name__c]
            }));
        } else if (error) {
            console.error(error);
        }
    }

    // -----------------------------------------
    // ADD TO CART
    // -----------------------------------------
    handleAddToBag(event) {
        const productId = event.target.dataset.id;
        const product = this.products.find(p => p.id === productId);

        this.cartItems = [...this.cartItems, product];

        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Added!',
                message: `${product.name} added to cart.`,
                variant: 'success'
            })
        );
    }

    get cartCount() {
        return this.cartItems.length;
    }

    get totalAmount() {
        return this.cartItems.reduce((total, item) => total + item.price, 0).toFixed(2);
    }

    // -----------------------------------------
    // OPEN & CLOSE CART POPUP
    // -----------------------------------------
    openCart() {
        this.isCartOpen = true;
    }

    closeCart() {
        this.isCartOpen = false;
    }

    // -----------------------------------------
    // REMOVE ITEM FROM CART
    // -----------------------------------------
    removeFromCart(event) {
        const id = event.target.dataset.id;
        this.cartItems = this.cartItems.filter(item => item.id !== id);
    }

    // -----------------------------------------
    // PLACE ORDER (Creates Order + OrderItems)
    // -----------------------------------------
    handlePlaceOrder() {
        console.log('Place order button clicked');
        console.log('Cart items:', this.cartItems);
        
        if (this.cartItems.length === 0) {
            console.log('Cart is empty');
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Cart Empty',
                    message: 'Please add items to cart before placing order.',
                    variant: 'warning'
                })
            );
            return;
        }

        const orderItemsData = this.cartItems.map(item => ({
            productId: item.id,
            quantity: 1,
            price: item.price
        }));

        console.log('Order items data:', JSON.stringify(orderItemsData));

        createOrderAndItems({ itemsJson: JSON.stringify(orderItemsData) })
            .then(result => {
                console.log('Order creation result:', result);
                
                // Store order details for success popup
                this.orderDetails = {
                    message: result,
                    itemCount: this.cartItems.length,
                    totalAmount: this.totalAmount,
                    items: this.cartItems.map(item => item.name)
                };

                console.log('Order details:', this.orderDetails);

                // Close cart and show success popup
                this.isCartOpen = false;
                this.isOrderSuccessPopupOpen = true;

                // Clear cart
                this.cartItems = [];

                // Also show toast for immediate feedback
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Success',
                        message: 'Your order has been placed successfully!',
                        variant: 'success'
                    })
                );
            })
            .catch(error => {
                console.error('Error placing order:', error);
                console.error('Error details:', JSON.stringify(error));
                
                let errorMessage = 'Unknown error occurred';
                if (error.body && error.body.message) {
                    errorMessage = error.body.message;
                } else if (error.message) {
                    errorMessage = error.message;
                }
                
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error placing order',
                        message: errorMessage,
                        variant: 'error'
                    })
                );
            });
    }

    // -----------------------------------------
    // CLOSE SUCCESS POPUP
    // -----------------------------------------
    closeSuccessPopup() {
        this.isOrderSuccessPopupOpen = false;
        this.orderDetails = null;
    }
}