import * as React from "react";
import { decodeAuthToken } from "@/utilities/decodeAuthToken";
import { Avatar } from "@/components/ui/avatar";

const CreatedByCell: React.FC = () => {
  const [userDetails, setUserDetails] = React.useState<{
    name: string;
    email: string;
  } | null>(null);

  React.useEffect(() => {
    const user = decodeAuthToken();
    setUserDetails(user);
  }, []);

  if (!userDetails) {
    return <div className="text-sm text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="flex items-center justify-start gap-2">
      <Avatar className="h-4 w-4 rounded-full bg-primary"></Avatar>
      <span className="truncate font-semibold">{userDetails.name || "Unknown user"}</span>
    </div>
  );
};

export default CreatedByCell;