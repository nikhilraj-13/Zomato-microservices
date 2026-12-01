const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    restaurantId: {
      type: String,
      required: true,
      trim: true
    },
    items: {
      type: [mongoose.Schema.Types.Mixed],
      required: true
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    deliveryAddress: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: ["PLACED", "CANCELLED"],
      default: "PLACED"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Order", orderSchema);
