import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Small } from "@/components/ui/typography";
import Link from "next/link";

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
                <BreadcrumbPage>
                  <Small>{route.name}</Small>
                </BreadcrumbPage>
              </BreadcrumbItem>
            );
          }
          return (
            <BreadcrumbItem key={index}>
              <Link href={route.href}>{route.name}</Link>
              <BreadcrumbSeparator />
            </BreadcrumbItem>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
