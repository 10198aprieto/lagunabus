import { Camera, Check, CreditCard, ImageIcon, Loader2, Plus, Trash2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useCards } from "@/hooks/use-cards";
import { CARD_TONES, isCardNumber, normalizeCardContent, type BusCard, type CardTone } from "@/lib/cards";
import { cn } from "@/lib/utils";

const TONE: Record<CardTone, { card: string; label: string }> = {
  teal: { card: "bg-primary text-primary-foreground", label: "Turquesa" },
  green: { card: "bg-line-l02 text-primary-foreground", label: "Verde" },
  ink: { card: "bg-ink text-ink-foreground", label: "Azul noche" },
  amber: { card: "bg-warning text-warning-foreground", label: "Ámbar" },
  red: { card: "bg-destructive text-destructive-foreground", label: "Rojo" },
};

/** Tarjetas Buscyl: el QR se guarda en el dispositivo para enseñarlo en el bus. */
export function CardsTab() {
  const { cards, add, remove } = useCards();
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState<BusCard | null>(null);

  if (cards === null) {
    return (
      <div className="px-4 pt-4">
        <Skeleton className="h-40 w-full rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="px-4 pt-4">
      {cards.length === 0 ? (
        <div className="pt-8 text-center">
          <span className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-accent text-primary">
            <CreditCard className="size-9" aria-hidden />
          </span>
          <h2 className="mt-5 text-2xl font-extrabold">Tus tarjetas Buscyl</h2>
          <p className="mx-auto mt-2 max-w-xs text-muted-foreground">
            Guarda el QR de tu tarjeta Buscyl en el dispositivo para enseñarlo en el bus sin conexión.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {cards.map((card) => (
            <li key={card.id}>
              <button
                type="button"
                onClick={() => setOpen(card)}
                aria-label={`Mostrar el QR de ${card.name}`}
                className={cn(
                  "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-3xl p-5 text-left shadow-card transition-transform active:scale-[0.98]",
                  TONE[card.tone].card,
                )}
              >
                <span className="min-w-0">
                  <span className="block text-xs font-semibold uppercase tracking-widest opacity-80">Tarjeta Buscyl</span>
                  <span className="mt-1 block truncate text-xl font-extrabold">{card.name}</span>
                  <span className="mt-3 block text-sm opacity-80">
                    {isCardNumber(card.content) ? `Nº ${card.content}` : "Toca para enseñar el QR"}
                  </span>
                </span>
                <span className="rounded-xl bg-white p-1.5">
                  <QRCodeSVG value={card.content} size={64} bgColor="#ffffff" fgColor="#000000" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Button onClick={() => setAdding(true)} className="mt-8 h-14 w-full rounded-2xl text-base font-bold">
        <Plus className="size-5" /> Añadir tarjeta
      </Button>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Se guarda solo en este dispositivo. Nada se envía a ningún servidor.
      </p>

      {adding ? (
        <AddCardDialog
          onClose={() => setAdding(false)}
          onSave={(card) => {
            add(card);
            setAdding(false);
            toast.success("Tarjeta guardada en este dispositivo");
          }}
        />
      ) : null}

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-sm rounded-3xl">
          {open ? (
            <>
              <DialogHeader>
                <DialogTitle>{open.name}</DialogTitle>
                <DialogDescription>Enseña este QR al lector del autobús. Sube el brillo de la pantalla si no lo lee.</DialogDescription>
              </DialogHeader>
              <div className="mx-auto rounded-2xl bg-white p-4">
                <QRCodeSVG value={open.content} size={240} bgColor="#ffffff" fgColor="#000000" level="M" title={`QR de ${open.name}`} />
              </div>
              {isCardNumber(open.content) ? (
                <p className="text-center text-2xl font-extrabold tabular-nums tracking-[0.3em]">{open.content}</p>
              ) : null}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" className="text-destructive hover:text-destructive">
                    <Trash2 className="size-4" /> Borrar tarjeta
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Borrar «{open.name}»?</AlertDialogTitle>
                    <AlertDialogDescription>Se quitará de este dispositivo. Podrás volver a añadirla cuando quieras.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        remove(open.id);
                        setOpen(null);
                      }}
                    >
                      Borrar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AddCardDialog({ onClose, onSave }: { onClose: () => void; onSave: (card: Omit<BusCard, "id" | "createdAt">) => void }) {
  const [name, setName] = useState("");
  const [tone, setTone] = useState<CardTone>("teal");
  const [digits, setDigits] = useState("");
  const [scanned, setScanned] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);

  const content = scanned !== null ? normalizeCardContent(scanned, "qr") : normalizeCardContent(digits, "number");

  const onPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(null);
    setReading(true);
    try {
      const { decodeQrFromFile } = await import("@/lib/qr-decode");
      const text = await decodeQrFromFile(file);
      if (text && normalizeCardContent(text, "qr")) {
        setScanned(text);
        setDigits("");
      } else {
        setError("No hemos encontrado un QR en la imagen. Prueba con más luz y el QR centrado, o escribe los 6 números.");
      }
    } catch {
      setError("No se ha podido abrir la imagen. Prueba con otra foto.");
    } finally {
      setReading(false);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!content) {
      setError("Añade el QR con una foto o escribe los 6 números de la tarjeta.");
      return;
    }
    onSave({ name: name.trim() || "Mi tarjeta", content, tone });
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nueva tarjeta Buscyl</DialogTitle>
          <DialogDescription>Se guarda solo en este dispositivo. Nada se envía a ningún servidor.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="card-name">Nombre</Label>
            <Input id="card-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Mi tarjeta" maxLength={40} className="h-11" />
          </div>

          <fieldset className="space-y-2">
            <legend className="mb-1.5 text-sm font-medium">QR de la tarjeta</legend>
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="outline" className="h-12" disabled={reading} onClick={() => cameraInput.current?.click()}>
                <Camera className="size-4" /> Hacer foto
              </Button>
              <Button type="button" variant="outline" className="h-12" disabled={reading} onClick={() => galleryInput.current?.click()}>
                <ImageIcon className="size-4" /> De la galería
              </Button>
            </div>
            <input ref={cameraInput} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-label="Hacer una foto del QR" onChange={onPhoto} />
            <input ref={galleryInput} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Elegir una foto del QR de la galería" onChange={onPhoto} />
            {reading ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
                <Loader2 className="size-4 animate-spin" aria-hidden /> Leyendo el QR…
              </p>
            ) : null}
            {scanned !== null ? (
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-primary/50 bg-accent/60 p-3" role="status">
                <span className="rounded-lg bg-white p-1">
                  <QRCodeSVG value={scanned} size={48} bgColor="#ffffff" fgColor="#000000" />
                </span>
                <span className="flex min-w-0 items-center gap-1.5 text-sm font-semibold">
                  <Check className="size-4 shrink-0 text-primary" aria-hidden /> QR leído correctamente
                </span>
                <Button type="button" variant="ghost" size="sm" onClick={() => setScanned(null)}>
                  Quitar
                </Button>
              </div>
            ) : null}
          </fieldset>

          {scanned === null ? (
            <div className="space-y-2">
              <Label htmlFor="card-number">O escribe los 6 números de la tarjeta</Label>
              <InputOTP
                id="card-number"
                maxLength={6}
                inputMode="numeric"
                pattern="^[0-9]*$"
                value={digits}
                onChange={(value) => {
                  setDigits(value);
                  setError(null);
                }}
              >
                <InputOTPGroup>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <InputOTPSlot key={i} index={i} className="size-11 text-lg font-bold" />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>
          ) : null}

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Color</legend>
            <div className="flex gap-3">
              {CARD_TONES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTone(t)}
                  aria-label={TONE[t].label}
                  aria-pressed={tone === t}
                  className={cn("size-10 rounded-full", TONE[t].card, tone === t && "ring-3 ring-foreground ring-offset-2 ring-offset-background")}
                />
              ))}
            </div>
          </fieldset>

          {error ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          ) : null}
          <Button type="submit" className="h-12 w-full rounded-2xl text-base font-bold" disabled={!content || reading}>
            Guardar tarjeta
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
