import express from "express";
import { dbConnection } from "../index.js";
import { appConstants } from "../config/appConstants.js";

export const router = express.Router();

router.get("/", async (req, res) => {
  const sessionUuid = req.cookies.sessionId
  const getCartItemsQuery = `
     select ci.id, p.name, p.price, ci.quantity
     from cart_item as ci 
     join product as p on ci.product_id = p.id
     where ci.session_uuid = "${sessionUuid}";
  `
  const [cartItemsDbResult] = await dbConnection.query(getCartItemsQuery)
  const cart = {
    cartItems: [],
    totalPrice: 0
  }

  for (let index = 0; index < cartItemsDbResult.length; index++) {
    const cartDbItem = cartItemsDbResult[index];
    const cartItem = {
      id: cartDbItem.id,
      name: cartDbItem.name,
      price: Number(cartDbItem.price),
      quantity: Number(cartDbItem.quantity),
      total:  Number(cartDbItem.price) * Number(cartDbItem.quantity)
    }
    cart.totalPrice += cartItem.total
    cart.cartItems.push(cartItem)
  }
  res.render("cart", { pageName: "Cart", cart: cart });
});

router.get("/", (req, res) => {
  res.render("cart");
});

router.post("/delete", async (req, res) => {
  const cartItemId = req.body.cartItemId
  const cartItemDeleteQuery = `
    delete from cart_item
    where id = ${cartItemId}
  `;
  const [deleteItemDbResult] = await dbConnection.query(cartItemDeleteQuery)

  res.redirect(`/cart`)
})