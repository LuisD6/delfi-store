import type { Size } from "@/interfaces";
import { formatSizeLabel } from "@/utils";
import clsx from "clsx";

interface Props {
  selectedSize?: Size;
  availableSizes: Size[];
  onSizeChanged?: (size: Size) => void;
}

export const SizeSelector = ({ selectedSize, availableSizes, onSizeChanged }: Props) => {
  return (
    <div className="my-4">
      <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 mb-2.5">
        Selecciona talla / presentación
      </h3>

      <div className="flex flex-wrap gap-2">
        {availableSizes.map((size) => (
          <button
            type="button"
            key={size}
            onClick={() => onSizeChanged?.(size)}
            className={clsx(
              "min-h-[42px] min-w-[46px] px-3.5 py-2 rounded-lg border text-sm font-semibold transition-all",
              {
                "bg-neutral-950 text-white border-neutral-950 shadow-sm": size === selectedSize,
                "bg-white text-neutral-800 border-neutral-300 hover:border-neutral-900":
                  size !== selectedSize,
              }
            )}
          >
            {formatSizeLabel(size)}
          </button>
        ))}
      </div>
    </div>
  );
};
