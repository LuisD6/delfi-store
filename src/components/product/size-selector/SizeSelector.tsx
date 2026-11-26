import type { Size } from "@/interfaces";
import clsx from "clsx";

interface Props {
  selectedSize?: Size;
  availableSizes: Size[];
  onSizeChanged?: (size: Size) => void;
}

export const SizeSelector = ({ selectedSize, availableSizes, onSizeChanged }: Props) => {
  return (
    <div className="my-5">
      <h3 className="font-bold mb-4">Tallas disponibles</h3>

      <div className="flex">
        {availableSizes.map((size) => (
          <button
            key={size}
            onClick={() => onSizeChanged?.(size)}
            className={clsx("mx-2 hover:underline text-lg px-2 py-1 rounded border", {
              "bg-blue-600 text-white border-blue-600": size === selectedSize,
              "bg-gray-100 border-gray-300": size !== selectedSize,
            })}
          >
            {size}
          </button>
        ))}
      </div>
    </div>
  );
};
