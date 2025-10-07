import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useCreateAsset } from "@/hooks/useAssets";
import { useGroups, useGroupMembers } from "@/hooks/useGroups";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  value: z.string().min(1, "Current value is required"),
  purchase_value: z.string().optional(),
  purchase_date: z.date().optional(),
  room: z.string().optional(),
  notes: z.string().optional(),
  is_liquid: z.boolean().default(false),
  group_id: z.string().optional(),
  currency: z.string().default("EUR"),
  purchased_by_user_id: z.string().optional(),
  used_by_user_ids: z.array(z.string()).default([]),
});

export function CreateAssetDialog() {
  const [open, setOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<{ id: string; email: string } | null>(null);
  const createAsset = useCreateAsset();
  const { data: groups } = useGroups();
  const { data: groupMembers } = useGroupMembers(selectedGroupId || "");

  // Get current user
  useState(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setCurrentUser({ id: user.id, email: user.email || "You" });
      }
    });
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      value: "",
      purchase_value: "",
      room: "",
      notes: "",
      is_liquid: false,
      currency: "EUR",
      purchased_by_user_id: "",
      used_by_user_ids: [],
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const { data: { user } } = await supabase.auth.getUser();
    
    // Ensure at least current user is in used_by if empty
    const usedByIds = values.used_by_user_ids.length > 0 
      ? values.used_by_user_ids 
      : user?.id ? [user.id] : [];

    if (usedByIds.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one person who uses this asset",
        variant: "destructive",
      });
      return;
    }
    
    createAsset.mutate(
      {
        name: values.name,
        value: parseFloat(values.value),
        purchase_value: values.purchase_value ? parseFloat(values.purchase_value) : undefined,
        purchase_date: values.purchase_date ? format(values.purchase_date, "yyyy-MM-dd") : undefined,
        room: values.room || undefined,
        notes: values.notes || undefined,
        is_liquid: values.is_liquid,
        as_of_date: format(new Date(), "yyyy-MM-dd"),
        group_id: values.group_id && values.group_id !== "personal" ? values.group_id : null,
        currency: values.currency,
        purchased_by_user_id: values.purchased_by_user_id || user?.id,
        used_by_user_ids: usedByIds,
      },
      {
        onSuccess: () => {
          setOpen(false);
          form.reset();
          setSelectedGroupId(null);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add Asset</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Asset</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Asset Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Sofa, TV, Washing Machine" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Value</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="1000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="purchase_value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Purchase Value (Optional)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="1200" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="purchase_date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Purchase Date (Optional)</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date > new Date()}
                          initialFocus
                          className="pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="room"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Room/Division</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select room" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="living_room">Living Room</SelectItem>
                        <SelectItem value="bedroom">Bedroom</SelectItem>
                        <SelectItem value="kitchen">Kitchen</SelectItem>
                        <SelectItem value="bathroom">Bathroom</SelectItem>
                        <SelectItem value="dining_room">Dining Room</SelectItem>
                        <SelectItem value="office">Office</SelectItem>
                        <SelectItem value="garage">Garage</SelectItem>
                        <SelectItem value="garden">Garden</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="group_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ownership</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                      field.onChange(value);
                      setSelectedGroupId(value !== "personal" ? value : null);
                      form.setValue("purchased_by_user_id", "");
                      form.setValue("used_by_user_ids", []);
                    }} 
                    value={field.value || "personal"}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Personal (just you)" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="personal">Personal (just you)</SelectItem>
                      {groups?.map((group) => (
                        <SelectItem key={group.id} value={group.id}>
                          Shared with {group.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedGroupId && groupMembers && groupMembers.length > 0 ? (
              <>
                <FormField
                  control={form.control}
                  name="purchased_by_user_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Purchased By</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select who bought it" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {groupMembers.map((member) => (
                            <SelectItem key={member.user_id} value={member.user_id}>
                              {(member as any).profiles?.name || (member as any).profiles?.email || "Unknown"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="used_by_user_ids"
                  render={() => (
                    <FormItem>
                      <FormLabel className="text-base">Who Uses This Asset? *</FormLabel>
                      <p className="text-sm text-muted-foreground mb-2">
                        Select all people who will use this asset
                      </p>
                      <div className="space-y-2 border rounded-lg p-4 bg-muted/30">
                        {groupMembers.map((member) => (
                          <FormField
                            key={member.user_id}
                            control={form.control}
                            name="used_by_user_ids"
                            render={({ field }) => (
                              <FormItem className="flex items-center space-x-3 space-y-0 p-2 hover:bg-accent/50 rounded-md transition-colors">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(member.user_id)}
                                    onCheckedChange={(checked) => {
                                      const currentValue = field.value || [];
                                      if (checked) {
                                        field.onChange([...currentValue, member.user_id]);
                                      } else {
                                        field.onChange(currentValue.filter((id) => id !== member.user_id));
                                      }
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="text-sm font-normal cursor-pointer flex-1">
                                  {(member as any).profiles?.name || (member as any).profiles?.email || "Unknown"}
                                </FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            ) : (
              <FormField
                control={form.control}
                name="used_by_user_ids"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base">Who Uses This Asset? *</FormLabel>
                    <p className="text-sm text-muted-foreground mb-2">
                      This personal asset will be used by you
                    </p>
                    <div className="border rounded-lg p-4 bg-muted/30">
                      <FormItem className="flex items-center space-x-3 space-y-0 p-2">
                        <FormControl>
                          <Checkbox
                            checked={currentUser ? field.value?.includes(currentUser.id) : false}
                            onCheckedChange={(checked) => {
                              if (currentUser) {
                                field.onChange(checked ? [currentUser.id] : []);
                              }
                            }}
                          />
                        </FormControl>
                        <FormLabel className="text-sm font-normal cursor-pointer flex-1">
                          {currentUser?.email || "You"}
                        </FormLabel>
                      </FormItem>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="is_liquid"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Liquid Asset</FormLabel>
                    <div className="text-sm text-muted-foreground">
                      Easy to sell or convert to cash
                    </div>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add any additional details..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createAsset.isPending}>
                {createAsset.isPending ? "Adding..." : "Add Asset"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
