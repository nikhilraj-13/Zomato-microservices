const mongoose = require("mongoose");
const Order = require("../models/Order");
const publishOrderEvent = require("../rabbitmq/publisher");

/**
 * Creates a new order and publishes an order.created event.
 */
const createOrder = async (req, res) => {
  try {
    const {
      restaurantId,
      items,
      totalAmount,
      deliveryAddress
    } = req.body || {};

    if (
      !restaurantId ||
      !items ||
      !Array.isArray(items) ||
      items.length === 0 ||
      totalAmount === undefined ||
      totalAmount === null ||
      !deliveryAddress
    ) {
      return res.status(400).json({
        message: "restaurantId, items, totalAmount and deliveryAddress are required"
      });
    }

    const order = await Order.create({
      userId: req.user.id,
      restaurantId,
      items,
      totalAmount,
      deliveryAddress
    });

    publishOrderEvent({
      type: "order.created",
      orderId: order._id,
      userId: order.userId,
      restaurantId: order.restaurantId,
      items: order.items,
      totalAmount: order.totalAmount,
      deliveryAddress: order.deliveryAddress
    });

    res.status(201).json({
      message: "Order created successfully",
      order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
};

/**
 * Lists all orders belonging to the authenticated user.
 */
const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({
      createdAt: -1
    });

    res.json({
      orders
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
};

/**
 * Fetches a single order belonging to the authenticated user.
 */
const getOrderById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    res.json({
      order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
};

/**
 * Cancels a PLACED order and publishes an order.cancelled event.
 */
const cancelOrder = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    if (order.status !== "PLACED") {
      return res.status(400).json({
        message: "Only PLACED orders can be cancelled"
      });
    }

    order.status = "CANCELLED";
    await order.save();

    publishOrderEvent({
      type: "order.cancelled",
      orderId: order._id,
      userId: order.userId,
      restaurantId: order.restaurantId
    });

    res.json({
      message: "Order cancelled",
      order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  cancelOrder
};
