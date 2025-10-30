import { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // <-- corregido
import myContext from "../../context/myContext";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { addToCart } from "../../redux/cartSlice";
import Slider from "react-slick";
import { ChevronLeft, ChevronRight, Eye, ShoppingCart } from "lucide-react";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// (opcional) helper por si price viene como string "12.345,67"
const toNumberAR = (val) => {
  if (typeof val === "number") return val;
  if (typeof val === "string")
    return Number(val.replace(/\./g, "").replace(",", "."));
  return 0;
};

// Flechas personalizadas
const PrevArrow = ({ onClick }) => (
  <div
    className="hidden md:flex absolute left-0 top-1/2 transform -translate-y-1/2 z-10 cursor-pointer bg-white dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-600 shadow p-2 rounded-full"
    onClick={onClick}
  >
    <ChevronLeft size={22} />
  </div>
);

const NextArrow = ({ onClick }) => (
  <div
    className="hidden md:flex absolute right-0 top-1/2 transform -translate-y-1/2 z-10 cursor-pointer bg-white dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-600 shadow p-2 rounded-full"
    onClick={onClick}
  >
    <ChevronRight size={22} />
  </div>
);

const HomePageProductCard = () => {
  const navigate = useNavigate();
  const { getAllProduct } = useContext(myContext) || { getAllProduct: [] };

  const cartItems = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  // ✅ No recargues acá. El reducer hace el +10% y guarda price=priceCard.
  const addCart = (item) => {
    // Mandamos el precio base (transferencia). El slice lo normaliza.
    const priceTransfer = toNumberAR(item.price);

    dispatch(
      addToCart({
        ...item,
        price: priceTransfer, // base (transferencia)
        priceTransfer, // explícito (por si querés usarlo después)
        quantity: 1,
      })
    );
    toast.success("Agregado al carrito");
  };

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cartItems));
  }, [cartItems]);

  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 4,
    slidesToScroll: 1,
    arrows: true,
    autoplay: true,
    autoplaySpeed: 5000,
    pauseOnHover: true,
    prevArrow: <PrevArrow />,
    nextArrow: <NextArrow />,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 3 } },
      { breakpoint: 768, settings: { slidesToShow: 2 } },
      { breakpoint: 480, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <div className="mt-12 px-4">
      <h1 className="text-center mb-6 text-2xl font-semibold dark:text-white">
        Destacados
      </h1>
      <div className="relative">
        <Slider {...settings}>
          {Array.isArray(getAllProduct) &&
            getAllProduct.slice(0, 10).map((item) => {
              const { id, title, price, productImageUrl } = item;

              const priceOriginal = toNumberAR(price); // transferencia
              const priceDiscount = Math.round(priceOriginal * 1.25); // tachado demo
              const priceInstallments = Math.round(priceOriginal * 1.1); // cuotas (solo display)

              return (
                <div key={id} className="px-2 m-4">
                  <div className="bg-white dark:bg-gray-900 border p-2 border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm hover:shadow-[0_0_15px_#06b6d4] hover:border-cyan-500 transition-all duration-300">
                    {/* Imagen */}
                    <img
                      onClick={() => navigate(`/productinfo/${id}`)}
                      className="h-52 sm:h-60 w-full object-cover cursor-pointer"
                      src={productImageUrl}
                      alt={title}
                    />

                    {/* Contenido */}
                    <div className="p-4 space-y-2">
                      <h2 className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
                        {title}
                      </h2>

                      {/* Precio tachado */}
                      <p className="text-xs text-gray-400 line-through">
                        ${priceDiscount.toLocaleString("es-AR")}
                      </p>

                      {/* Precio transferencia (display) */}
                      <div className="min-h-[50px] flex flex-col justify-center">
                        <p className="text-xl font-bold text-[#08BC08] dark:text-[#08BC08]">
                          ${priceOriginal.toLocaleString("es-AR")}
                          <span className="text-sm text-[#08BC08] font-medium ml-2">
                            con transferencia
                          </span>
                        </p>
                      </div>

                      {/* Precio en cuotas (display) */}
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        ${priceInstallments.toLocaleString("es-AR")} en cuotas
                      </p>

                      {/* Botones */}
                      <div className="flex flex-col gap-2 mt-3">
                        <button
                          onClick={() => navigate(`/productinfo/${id}`)}
                          className="w-full flex items-center justify-center gap-2 bg-[#08BC08] hover:bg-cyan-500 text-white font-medium py-2 px-4 rounded-full text-sm transition-colors"
                        >
                          <Eye size={16} /> VER MÁS
                        </button>
                        <button
                          onClick={() => addCart(item)}
                          className="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-800 text-white font-medium py-2 px-4 rounded-full text-sm transition-colors"
                        >
                          <ShoppingCart size={16} /> AGREGAR AL CARRITO
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
        </Slider>
      </div>
    </div>
  );
};

export default HomePageProductCard;
