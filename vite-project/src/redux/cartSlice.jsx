import { createSlice } from "@reduxjs/toolkit";

// --- Config ---
const MARKUP_FACTOR = 1.1; // +10% tarjeta

// Normaliza strings con puntos/comas a número (ej: "12.345,67")
const toNumberAR = (val) => {
  if (typeof val === "number") return val;
  if (typeof val === "string") {
    return Number(val.replace(/\./g, "").replace(",", "."));
  }
  return 0;
};

// Lee el carrito desde localStorage al inicializar el estado (con try/catch por seguridad)
const safeGetCart = () => {
  try {
    const raw =
      typeof localStorage !== "undefined" && localStorage.getItem("cart");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const initialState = safeGetCart();

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(state, action) {
      const p = action.payload || {};

      // Precio base (transferencia) puede venir como p.price o p.priceTransfer
      const priceTransfer = toNumberAR(p.priceTransfer ?? p.price);
      const priceCard = Math.round(priceTransfer * MARKUP_FACTOR);
      const quantity = Number(p.quantity || 1);

      const existingItem = state.find((item) => item.id === p.id);

      if (existingItem) {
        // Si ya existe: sumo cantidad y normalizo a tarjeta
        existingItem.quantity += quantity;
        existingItem.priceTransfer = priceTransfer;
        existingItem.priceCard = priceCard;
        existingItem.price = priceCard; // <- precio efectivo para totales
        existingItem.priceType = "card";
      } else {
        // Si no existe: lo creo ya normalizado a tarjeta
        state.push({
          ...p,
          quantity,
          priceTransfer,
          priceCard,
          price: priceCard, // <- precio efectivo para totales
          priceType: "card",
        });
      }
    },

    deleteFromCart(state, action) {
      return state.filter((item) => item.id !== action.payload.id);
    },

    incrementQuantity(state, action) {
      const item = state.find((item) => item.id === action.payload);
      if (item) {
        item.quantity++;
      }
    },

    decrementQuantity(state, action) {
      const item = state.find((item) => item.id === action.payload);
      if (item && item.quantity > 1) {
        item.quantity--;
      }
    },

    updateQuantity(state, action) {
      const { id, quantity } = action.payload;
      const item = state.find((item) => item.id === id);
      const q = Number(quantity);
      if (item && !isNaN(q) && q > 0) {
        item.quantity = q;
      }
    },
  },
});

export const {
  addToCart,
  deleteFromCart,
  incrementQuantity,
  decrementQuantity,
  updateQuantity,
} = cartSlice.actions;

export default cartSlice.reducer;
