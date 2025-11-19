import {
  AlertDialog,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "../ui/alert-dialog";
import { cn } from "@/lib/utils";

export const Alert = ({
  open,
  setOpen,
  title,
  description,
  action,
  actionLabel,
  actionClassName,
  cancelLabel,
  cancelClassName,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  title: string;
  description: string;
  action: () => void;
  actionLabel: string;
  actionClassName: string;
  cancelLabel: string;
  cancelClassName: string;
}) => {
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
     

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className={cn(cancelClassName)}>
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={action}
            className={cn(
              "bg-red-600 hover:bg-red-700 text-white",
              actionClassName
            )}
          >
            {actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
