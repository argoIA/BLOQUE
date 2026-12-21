import { Icon } from "@/components/Icon";
import { iconNames } from "@/components/Icon/paths";

export function IconPreview() {
  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {iconNames.map((name) => (
          <div key={name} className="flex flex-col gap-3 rounded-sm border border-line p-5">
            <Icon name={name} size={40} />
            <span className="text-sm">{name}</span>
          </div>
        ))}
      </div>
      <div className="flex items-end gap-6 text-error">
        {[16, 18, 20, 24, 32].map((size) => (
          <Icon key={size} name="alert-error" size={size} />
        ))}
      </div>
    </div>
  );
}
