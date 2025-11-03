import { Injectable } from '@nestjs/common';
import { Cart, CartItem } from '../entities';

@Injectable()
export class CartService {
  private userCarts: Record<string, Cart> = {};

  findByUserId(userId: string): Cart {
    return this.userCarts[userId];
  }

  createByUserId(user_id: string): Cart {
    const userCart = new Cart();
    this.userCarts[user_id] = userCart;
    return userCart;
  }

  findOrCreateByUserId(userId: string): Cart {
    const userCart = this.findByUserId(userId);

    if (userCart) {
      return userCart;
    }

    return this.createByUserId(userId);
  }

  updateByUserId(userId: string, cartItem: CartItem): Cart {
    const userCart = this.findOrCreateByUserId(userId);

    const index = userCart.items.findIndex(
      ({ product }) => product.id === cartItem.product.id,
    );

    if (index === -1) {
      userCart.items.push(cartItem);
    } else if (cartItem.count === 0) {
      userCart.items.splice(index, 1);
    } else {
      userCart.items[index] = cartItem;
    }

    return userCart;
  }

  removeByUserId(userId): void {
    this.userCarts[userId] = null;
  }
}
