import express from "express";
import { dbConnection } from "../index.js";
import { appConstants } from "../config/appConstants.js";


export const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const [cart] = await dbConnection.query(
      `select id, full_name as fullName, status, payment_type as paymentType, order_date as orderDate
       from user_order `,
    );
    res.render("cart", { pageName: "Cart", cart: cart });
  } catch (error) {
    console.log(`Error: ${error}`)
    res.render("server-error")
  }

});

router.get("/cart", async (req, res) => {
  const cart = Number(req.query.id)

  if (Number.isInteger(cart) && cart > 0) {
    const [cartDbResult] = await dbConnection.query(
      `select 
     uo.full_name as fullName, 
     oi.quantity, 
     oi.price, 
     p.id, 
     p.name,
     uo.street,
     uo.zip_code as zipCode,
     uo.city,
     uo.phone,
     uo.payment_type as paymentType,
     uo.status,
     uo.order_date as orderDate
     from user_order as uo
     join order_item as oi on oi.order_id = uo.id
     join product as p on oi.product_id = p.id
     where uo.id = ${cart};`
    )
    if(cartDbResult.length === 0) {
      res.render("Nema proizvoda", { title: "Nema proizvoda" })
      return
    }

    const cart = {
      fullName: cartDbResult[0].fullName,
      street: cartDbResult[0].street,
      city: cartDbResult[0].city,
      phone: cartDbResult[0].phone,
      zipCode: cartDbResult[0].zipCode,
      paymentType: cartDbResult[0].paymentType,
      status: cartDbResult[0].status,
      orderDate: cartDbResult[0].orderDate,
      orderItems: [],
      orderTotalAmount: 0
    }
    for (let index = 0; index < cartDbResult.length; index++) {
      const cartItem = cartDbResult[index];
      cart.orderItems.push({
        id: cartItem.id,
        name: cartItem.name, 
        price: cartItem.price, 
        quantity: cartItem.quantity,
        total: cartItem.price * cartItem.quantity

      })

    }
  
    for (let index = 0; index < cart.orderItems.length; index++) {
      const orderItem = cart.orderItems[index]
      cart.orderTotalAmount = cart.orderTotalAmount + orderItem.total
      
    }

    res.render("cart", {
      pageName: "Cart",
      cart: cart
    })
  } else {
    res.render("server-error", { title: "Server error" })
  }

})

router.get("/", (req, res) => {
  res.render("cart");
});