import CMS from "@/pages/CMS";

export default function ContentModule() {
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <CMS />
      </div>
    </div>
  );
}
