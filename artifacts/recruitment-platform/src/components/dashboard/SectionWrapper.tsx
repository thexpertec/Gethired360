import { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface SectionWrapperProps {
  id: string;
  title: string;
  icon: LucideIcon;
  children: ReactNode;
  action?: ReactNode;
}

export function SectionWrapper({ id, title, icon: Icon, children, action }: SectionWrapperProps) {
  return (
    <Card id={id} className="scroll-mt-24 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden border-slate-200">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between py-4">
        <CardTitle className="text-lg flex items-center gap-3 text-slate-800">
          <div className="p-2 bg-primary/10 text-primary rounded-lg">
            <Icon className="w-5 h-5" />
          </div>
          {title}
        </CardTitle>
        {action && <div>{action}</div>}
      </CardHeader>
      <CardContent className="p-6">
        {children}
      </CardContent>
    </Card>
  );
}
