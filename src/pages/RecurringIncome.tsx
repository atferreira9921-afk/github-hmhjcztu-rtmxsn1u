import { useState } from "react";
import { useRecurringTransactions, useCreateRecurringTransaction, useDeleteRecurringTransaction } from "@/hooks/useRecurringTransactions";
import { useCategories } from "@/hooks/useCategories";
import { Header } from "@/components/Layout/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2, TrendingUp } from "lucide-react";
import BottomNavigation from "@/components/Layout/BottomNavigation";

const formSchema = z.object({
  description: z.string().min(1, "Description is required"),
  amount: z.string().min(1, "Amount is required"),
  category_id: z.string().optional(),
  day_of_month: z.string().default("1"),
});

export default function RecurringIncome() {
  const [open, setOpen] = useState(false);
  const { data: recurringIncome, isLoading } = useRecurringTransactions("income");
  const { data: incomeCategories } = useCategories("income");
  const createRecurring = useCreateRecurringTransaction();
  const deleteRecurring = useDeleteRecurringTransaction();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
      amount: "",
      category_id: "",
      day_of_month: "1",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    await createRecurring.mutateAsync({
      description: values.description,
      amount: parseFloat(values.amount),
      category_id: values.category_id || undefined,
      day_of_month: parseInt(values.day_of_month),
    });
    form.reset();
    setOpen(false);
  };

  const totalMonthlyIncome = recurringIncome?.reduce((sum, item) => sum + parseFloat(item.amount.toString()), 0) || 0;

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="Monthly Recurring Income" subtitle="Manage your regular income sources">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Income
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Recurring Income</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Salary, Food Allowance" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="category_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category (Optional)</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {incomeCategories?.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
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
                  name="day_of_month"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Day of Month</FormLabel>
                      <FormControl>
                        <Input type="number" min="1" max="31" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full">Create</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </Header>

      <main className="max-w-md mx-auto p-4 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              Total Monthly Income
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">€{totalMonthlyIncome.toFixed(2)}</p>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {isLoading ? (
            <p>Loading...</p>
          ) : recurringIncome && recurringIncome.length > 0 ? (
            recurringIncome.map((item: any) => (
              <Card key={item.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{item.description}</h3>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        {item.category && (
                          <span className="flex items-center gap-1">
                            <span
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: item.category.color }}
                            />
                            {item.category.name}
                          </span>
                        )}
                        <span>Day {item.day_of_month} of each month</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-2xl font-bold text-green-600">
                        €{parseFloat(item.amount).toFixed(2)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteRecurring.mutate(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">No recurring income set up yet</p>
                <p className="text-sm text-muted-foreground mt-1">Click "Add Income" to get started</p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <BottomNavigation />
    </div>
  );
}