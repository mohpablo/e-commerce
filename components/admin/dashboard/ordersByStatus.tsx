import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { OrderStatusCount } from "@/types/order.type";

    

const statusColors: Record<string, string> = {
  PENDING: "bg-amber-500",
  PROCESSING: "bg-blue-500",
  SHIPPED: "bg-violet-500",
  DELIVERED: "bg-emerald-500",
  CANCELLED: "bg-rose-500",
};

type OrdersByStatusProps = {
  data: OrderStatusCount[];
};

export function OrdersByStatus({ data }: OrdersByStatusProps) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Orders by Status</CardTitle>
        <CardDescription>
          Distribution of orders during this period
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {data.map((item) => {
          const percentage = total > 0 ? (item.count / total) * 100 : 0;

          return (
            <div key={item.status} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className={`size-2.5 rounded-full ${
                      statusColors[item.status] ?? "bg-muted-foreground"
                    }`}
                  />

                  <span className="font-medium">
                    {item.status.charAt(0) + item.status.slice(1).toLowerCase()}
                  </span>
                </div>

                <span className="text-muted-foreground">
                  {item.count} ({percentage.toFixed(1)}%)
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full ${
                    statusColors[item.status] ?? "bg-muted-foreground"
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}

        {total === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No orders during this period.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
