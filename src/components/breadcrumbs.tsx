import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Small } from "@/components/ui/typography";
import Link from "next/link";
import { Skeleton } from "./ui/skeleton";

export function Breadcrumbs({
  routes,
  ...props
}: React.ComponentProps<typeof Breadcrumb> & {
  routes?: { name: string; href: string }[];
}) {
  return (
    <Breadcrumb {...props}>
      <BreadcrumbList>
        {routes?.map((route, index) => {
          if (index === routes.length - 1) {
            return (
              <BreadcrumbItem key={index}>
                <BreadcrumbPage>{route.name ? <Small>{route.name}</Small> : <Skeleton className="h-4 w-56 bg-gray-300" />}</BreadcrumbPage>
              </BreadcrumbItem>
            );
          }
          return (
            <BreadcrumbItem key={index}>
              {route.name ? <Link href={route.href}>{route.name}</Link> : <Skeleton className="h-4 w-56 bg-gray-300" />}
              <BreadcrumbSeparator />
            </BreadcrumbItem>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
