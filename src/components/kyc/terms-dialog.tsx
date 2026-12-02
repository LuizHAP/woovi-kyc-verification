"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useTranslation } from "@/i18n/use-translation";

export function TermsDialog({ id }: { id?: string }) {
  const { t } = useTranslation();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button id={id} type="button" variant="link" className="h-auto min-h-11 p-0 text-base">
          {t("review.terms.link")}
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">{t("review.terms.dialogTitle")}</DialogTitle>
          <DialogDescription className="text-base">{t("review.terms.body1")}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3 text-base text-muted-foreground">
          <p>{t("review.terms.body2")}</p>
          <p>{t("review.terms.body3")}</p>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              {t("actions.close")}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
