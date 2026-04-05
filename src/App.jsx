import React, { useEffect, useMemo, useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
  ThemeProvider,
  createTheme,
  useMediaQuery,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import SwapVertIcon from "@mui/icons-material/SwapVert";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

const STORAGE_KEYS = {
  transactions: "fd_transactions_v1",
  darkMode: "fd_dark_v1",
};

const CATEGORY_COLORS = {
  Food: "#8e44ad",
  Travel: "#2980b9",
  Shopping: "#e67e22",
  Bills: "#c0392b",
  Salary: "#27ae60",
  Freelance: "#16a085",
  Health: "#d35400",
  Entertainment: "#9b59b6",
  Other: "#7f8c8d",
};

const DEFAULT_TRANSACTIONS = [
  {
    id: 1,
    date: "2026-04-01",
    description: "Salary credited",
    category: "Salary",
    type: "income",
    amount: 82000,
  },
  {
    id: 2,
    date: "2026-04-02",
    description: "Groceries",
    category: "Food",
    type: "expense",
    amount: 4200,
  },
  {
    id: 3,
    date: "2026-04-04",
    description: "Electricity bill",
    category: "Bills",
    type: "expense",
    amount: 1800,
  },
  {
    id: 4,
    date: "2026-04-06",
    description: "Freelance project",
    category: "Freelance",
    type: "income",
    amount: 15000,
  },
  {
    id: 5,
    date: "2026-03-28",
    description: "Movie night",
    category: "Entertainment",
    type: "expense",
    amount: 1200,
  },
  {
    id: 6,
    date: "2026-03-25",
    description: "Uber rides",
    category: "Travel",
    type: "expense",
    amount: 2400,
  },
  {
    id: 7,
    date: "2026-03-20",
    description: "Clinic visit",
    category: "Health",
    type: "expense",
    amount: 2600,
  },
  {
    id: 8,
    date: "2026-03-18",
    description: "Bonus",
    category: "Salary",
    type: "income",
    amount: 12000,
  },
  {
    id: 9,
    date: "2026-02-14",
    description: "New sneakers",
    category: "Shopping",
    type: "expense",
    amount: 5400,
  },
  {
    id: 10,
    date: "2026-02-10",
    description: "Stock dividend",
    category: "Other",
    type: "income",
    amount: 3200,
  },
  {
    id: 11,
    date: "2026-02-03",
    description: "Internet bill",
    category: "Bills",
    type: "expense",
    amount: 999,
  },
  {
    id: 12,
    date: "2026-01-29",
    description: "Cafe meeting",
    category: "Food",
    type: "expense",
    amount: 650,
  },
];

const ROLE_OPTIONS = [
  { value: "viewer", label: "Viewer" },
  { value: "admin", label: "Admin" },
];

const TYPE_OPTIONS = [
  { value: "income", label: "Income" },
  { value: "expense", label: "Expense" },
];

const CATEGORY_OPTIONS = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Salary",
  "Freelance",
  "Health",
  "Entertainment",
  "Other",
];

function currency(n) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(n || 0));
}

function monthKey(dateStr) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(monthKeyValue) {
  const [year, month] = monthKeyValue.split("-");
  const d = new Date(Number(year), Number(month) - 1, 1);
  return d.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}

function sortByDateDesc(a, b) {
  return new Date(b.date).getTime() - new Date(a.date).getTime();
}

function App() {
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");

  const [darkMode, setDarkMode] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.darkMode);
    return stored ? JSON.parse(stored) : prefersDark;
  });

  const [role, setRole] = useState("viewer");
  const [transactions, setTransactions] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.transactions);
    return stored ? JSON.parse(stored) : DEFAULT_TRANSACTIONS;
  });

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortField, setSortField] = useState("date");
  const [sortDirection, setSortDirection] = useState("desc");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    date: "",
    description: "",
    category: "Other",
    type: "expense",
    amount: "",
  });

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.transactions,
      JSON.stringify(transactions),
    );
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.darkMode, JSON.stringify(darkMode));
  }, [darkMode]);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? "dark" : "light",
          primary: { main: "#2563eb" },
          background: {
            default: darkMode ? "#0b1220" : "#f4f7fb",
            paper: darkMode ? "#111827" : "#ffffff",
          },
        },
        shape: { borderRadius: 16 },
        typography: {
          fontFamily:
            'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
      }),
    [darkMode],
  );

  const summary = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const expenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const balance = income - expenses;
    return { income, expenses, balance };
  }, [transactions]);

  const monthlyData = useMemo(() => {
    const map = new Map();

    transactions.forEach((t) => {
      const key = monthKey(t.date);
      if (!map.has(key)) {
        map.set(key, { month: key, income: 0, expense: 0, net: 0 });
      }
      const item = map.get(key);
      if (t.type === "income") item.income += Number(t.amount);
      if (t.type === "expense") item.expense += Number(t.amount);
      item.net = item.income - item.expense;
    });

    return [...map.values()].sort((a, b) => a.month.localeCompare(b.month));
  }, [transactions]);

  const expenseCategoryData = useMemo(() => {
    const map = new Map();

    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        map.set(t.category, (map.get(t.category) || 0) + Number(t.amount));
      });

    return [...map.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = transactions
      .filter((t) => {
        const matchesSearch =
          !query ||
          t.description.toLowerCase().includes(query) ||
          t.category.toLowerCase().includes(query) ||
          t.type.toLowerCase().includes(query) ||
          t.date.includes(query);

        const matchesCategory =
          categoryFilter === "all" || t.category === categoryFilter;
        const matchesType = typeFilter === "all" || t.type === typeFilter;

        return matchesSearch && matchesCategory && matchesType;
      })
      .sort((a, b) => {
        let left = a[sortField];
        let right = b[sortField];

        if (sortField === "amount") {
          left = Number(left);
          right = Number(right);
        } else if (sortField === "date") {
          left = new Date(left).getTime();
          right = new Date(right).getTime();
        } else {
          left = String(left).toLowerCase();
          right = String(right).toLowerCase();
        }

        if (left < right) return sortDirection === "asc" ? -1 : 1;
        if (left > right) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });

    return result;
  }, [
    transactions,
    search,
    categoryFilter,
    typeFilter,
    sortField,
    sortDirection,
  ]);

  const insights = useMemo(() => {
    const highestCategory = expenseCategoryData[0] || null;

    const currentMonth = monthKey(new Date().toISOString().slice(0, 10));
    const currentMonthIndex = monthlyData.findIndex(
      (m) => m.month === currentMonth,
    );
    const current =
      currentMonthIndex >= 0
        ? monthlyData[currentMonthIndex]
        : { expense: 0, income: 0 };
    const prev =
      currentMonthIndex > 0
        ? monthlyData[currentMonthIndex - 1]
        : { expense: 0, income: 0 };

    const monthExpenseDiff = current.expense - prev.expense;
    const monthExpensePct =
      prev.expense === 0 ? null : (monthExpenseDiff / prev.expense) * 100;

    const savingsRate =
      summary.income === 0 ? 0 : (summary.balance / summary.income) * 100;

    return {
      highestCategory,
      monthExpenseDiff,
      monthExpensePct,
      savingsRate,
    };
  }, [expenseCategoryData, monthlyData, summary]);

  const openAddDialog = () => {
    setEditingId(null);
    setForm({
      date: new Date().toISOString().slice(0, 10),
      description: "",
      category: "Other",
      type: "expense",
      amount: "",
    });
    setDialogOpen(true);
  };

  const openEditDialog = (transaction) => {
    setEditingId(transaction.id);
    setForm({
      date: transaction.date,
      description: transaction.description,
      category: transaction.category,
      type: transaction.type,
      amount: String(transaction.amount),
    });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingId(null);
  };

  const handleSave = () => {
    if (!form.date || !form.description.trim() || !form.amount) return;

    const payload = {
      id: editingId ?? Date.now(),
      date: form.date,
      description: form.description.trim(),
      category: form.category,
      type: form.type,
      amount: Number(form.amount),
    };

    if (editingId) {
      setTransactions((prev) =>
        prev.map((t) => (t.id === editingId ? payload : t)),
      );
    } else {
      setTransactions((prev) => [payload, ...prev]);
    }

    closeDialog();
  };

  const handleDelete = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setTypeFilter("all");
    setSortField("date");
    setSortDirection("desc");
  };

  const isAdmin = role === "admin";

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
        <AppBar position="sticky" elevation={0} color="transparent">
          <Toolbar sx={{ py: 1, gap: 2, flexWrap: "wrap" }}>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h5" fontWeight={800}>
                Finance Dashboard
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Simple role-based dashboard for tracking income, expenses, and
                insights
              </Typography>
            </Box>

            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Role</InputLabel>
              <Select
                label="Role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                {ROLE_OPTIONS.map((item) => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Stack direction="row" alignItems="center" spacing={1}>
              <LightModeIcon fontSize="small" />
              <Switch
                checked={darkMode}
                onChange={(e) => setDarkMode(e.target.checked)}
              />
              <DarkModeIcon fontSize="small" />
            </Stack>
          </Toolbar>
        </AppBar>

        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Stack spacing={3}>
            <Paper sx={{ p: 2.5 }}>
              <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={2}
                justifyContent="space-between"
                alignItems={{ md: "center" }}
              >
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    Overview
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {isAdmin
                      ? "Admin can add, edit, and delete transactions."
                      : "Viewer mode is read-only for demonstration."}
                  </Typography>
                </Box>

                <Stack direction="row" spacing={1} flexWrap="wrap">
                  <Chip
                    label={`Role: ${role}`}
                    color={isAdmin ? "success" : "default"}
                  />
                  <Chip label={`Transactions: ${transactions.length}`} />
                </Stack>
              </Stack>

              <Grid container spacing={2} sx={{ mt: 0.5 }}>
                {[
                  {
                    title: "Total Balance",
                    value: summary.balance,
                    helper: "Income - Expenses",
                  },
                  {
                    title: "Income",
                    value: summary.income,
                    helper: "All credited money",
                  },
                  {
                    title: "Expenses",
                    value: summary.expenses,
                    helper: "All spent money",
                  },
                ].map((card) => (
                  <Grid item xs={12} sm={6} md={4} key={card.title}>
                    <Card variant="outlined" sx={{ height: "100%" }}>
                      <CardContent>
                        <Typography variant="body2" color="text.secondary">
                          {card.title}
                        </Typography>
                        <Typography
                          variant="h4"
                          fontWeight={800}
                          sx={{ my: 1 }}
                        >
                          {currency(card.value)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {card.helper}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Paper>

            <Grid container spacing={2}>
              <Grid item xs={12} lg={8}>
                <Card sx={{ height: "100%" }}>
                  <CardContent>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      sx={{ mb: 2 }}
                    >
                      <Box>
                        <Typography variant="h6" fontWeight={700}>
                          Monthly Trend
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Income, expenses, and net flow by month
                        </Typography>
                      </Box>
                    </Stack>

                    <Box sx={{ width: "100%", height: 340 }}>
                      {monthlyData.length === 0 ? (
                        <Box
                          sx={{
                            height: "100%",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Typography color="text.secondary">
                            No trend data available
                          </Typography>
                        </Box>
                      ) : (
                        <ResponsiveContainer>
                          <LineChart data={monthlyData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" tickFormatter={monthLabel} />
                            <YAxis />
                            <RechartsTooltip
                              formatter={(value) => currency(value)}
                              labelFormatter={(label) => monthLabel(label)}
                            />
                            <Legend />
                            <Line
                              type="monotone"
                              dataKey="income"
                              stroke="#22c55e"
                              strokeWidth={3}
                              dot={false}
                            />
                            <Line
                              type="monotone"
                              dataKey="expense"
                              stroke="#ef4444"
                              strokeWidth={3}
                              dot={false}
                            />
                            <Line
                              type="monotone"
                              dataKey="net"
                              stroke="#3b82f6"
                              strokeWidth={3}
                              dot={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} lg={4}>
                <Card sx={{ height: "100%" }}>
                  <CardContent>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
                      Spending Breakdown
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 2 }}
                    >
                      Category-wise expense distribution
                    </Typography>

                    <Box sx={{ width: "100%", height: 340 }}>
                      {expenseCategoryData.length === 0 ? (
                        <Box
                          sx={{
                            height: "100%",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Typography color="text.secondary">
                            No expense data available
                          </Typography>
                        </Box>
                      ) : (
                        <ResponsiveContainer>
                          <PieChart>
                            <Pie
                              data={expenseCategoryData}
                              dataKey="value"
                              nameKey="name"
                              innerRadius={70}
                              outerRadius={110}
                              paddingAngle={2}
                            >
                              {expenseCategoryData.map((entry) => (
                                <Cell
                                  key={entry.name}
                                  fill={
                                    CATEGORY_COLORS[entry.name] || "#64748b"
                                  }
                                />
                              ))}
                            </Pie>
                            <RechartsTooltip
                              formatter={(value) => currency(value)}
                            />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Highest Spending Category
                    </Typography>
                    <Typography variant="h5" fontWeight={800} sx={{ mt: 1 }}>
                      {insights.highestCategory
                        ? insights.highestCategory.name
                        : "No data"}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      {insights.highestCategory
                        ? `Total spent: ${currency(insights.highestCategory.value)}`
                        : "Add expense transactions to see this insight."}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Monthly Comparison
                    </Typography>
                    <Typography variant="h5" fontWeight={800} sx={{ mt: 1 }}>
                      {insights.monthExpenseDiff >= 0 ? "+" : "-"}
                      {currency(Math.abs(insights.monthExpenseDiff))}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      {insights.monthExpensePct === null
                        ? "Not enough data for percentage comparison."
                        : `Expenses ${insights.monthExpenseDiff >= 0 ? "increased" : "decreased"} by ${Math.abs(insights.monthExpensePct).toFixed(1)}% compared to previous month.`}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Savings Rate
                    </Typography>
                    <Typography variant="h5" fontWeight={800} sx={{ mt: 1 }}>
                      {insights.savingsRate.toFixed(1)}%
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      Net balance as a percentage of total income.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Paper sx={{ p: 2.5 }}>
              <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={2}
                justifyContent="space-between"
                alignItems={{ md: "center" }}
                sx={{ mb: 2 }}
              >
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    Transactions
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Search, filter, sort, and manage transaction records
                  </Typography>
                </Box>

                <Stack direction="row" spacing={1}>
                  {isAdmin && (
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={openAddDialog}
                    >
                      Add Transaction
                    </Button>
                  )}
                  <Button variant="outlined" onClick={resetFilters}>
                    Reset Filters
                  </Button>
                </Stack>
              </Stack>

              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search description, category, date..."
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={2}>
                  <FormControl fullWidth>
                    <InputLabel>Category</InputLabel>
                    <Select
                      label="Category"
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                      <MenuItem value="all">All</MenuItem>
                      {CATEGORY_OPTIONS.map((c) => (
                        <MenuItem key={c} value={c}>
                          {c}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={2}>
                  <FormControl fullWidth>
                    <InputLabel>Type</InputLabel>
                    <Select
                      label="Type"
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value)}
                    >
                      <MenuItem value="all">All</MenuItem>
                      {TYPE_OPTIONS.map((t) => (
                        <MenuItem key={t.value} value={t.value}>
                          {t.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={2}>
                  <FormControl fullWidth>
                    <InputLabel>Sort By</InputLabel>
                    <Select
                      label="Sort By"
                      value={sortField}
                      onChange={(e) => setSortField(e.target.value)}
                    >
                      <MenuItem value="date">Date</MenuItem>
                      <MenuItem value="amount">Amount</MenuItem>
                      <MenuItem value="category">Category</MenuItem>
                      <MenuItem value="description">Description</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={2}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<SwapVertIcon />}
                    onClick={() =>
                      setSortDirection((prev) =>
                        prev === "asc" ? "desc" : "asc",
                      )
                    }
                    sx={{ height: "56px" }}
                  >
                    {sortDirection === "asc" ? "Asc" : "Desc"}
                  </Button>
                </Grid>
              </Grid>

              <Box sx={{ overflowX: "auto" }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell align="right">Amount</TableCell>
                      {isAdmin && <TableCell align="right">Actions</TableCell>}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredTransactions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={isAdmin ? 6 : 5}>
                          <Box sx={{ py: 4, textAlign: "center" }}>
                            <Typography variant="h6">
                              No transactions found
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Try changing filters or add new data.
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredTransactions.map((t) => (
                        <TableRow key={t.id} hover>
                          <TableCell>
                            {new Date(t.date).toLocaleDateString("en-IN")}
                          </TableCell>
                          <TableCell>{t.description}</TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={t.category}
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={t.type}
                              color={t.type === "income" ? "success" : "error"}
                              variant="filled"
                            />
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>
                            {t.type === "expense" ? "-" : "+"}
                            {currency(t.amount)}
                          </TableCell>
                          {isAdmin && (
                            <TableCell align="right">
                              <Stack
                                direction="row"
                                spacing={1}
                                justifyContent="flex-end"
                              >
                                <Tooltip title="Edit">
                                  <IconButton
                                    size="small"
                                    onClick={() => openEditDialog(t)}
                                  >
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => handleDelete(t.id)}
                                  >
                                    <DeleteIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </Stack>
                            </TableCell>
                          )}
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </Box>
            </Paper>
          </Stack>
        </Container>

        <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="sm">
          <DialogTitle>
            {editingId ? "Edit Transaction" : "Add Transaction"}
          </DialogTitle>
          <DialogContent sx={{ pt: 1 }}>
            <Grid container spacing={2} sx={{ mt: 0.5 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Date"
                  type="date"
                  value={form.date}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, date: e.target.value }))
                  }
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Type</InputLabel>
                  <Select
                    label="Type"
                    value={form.type}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, type: e.target.value }))
                    }
                  >
                    {TYPE_OPTIONS.map((t) => (
                      <MenuItem key={t.value} value={t.value}>
                        {t.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    label="Category"
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value }))
                    }
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <MenuItem key={c} value={c}>
                        {c}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Amount"
                  type="number"
                  value={form.amount}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, amount: e.target.value }))
                  }
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />
            <Typography variant="body2" color="text.secondary">
              Admin only feature: this form simulates transaction creation and
              editing on the frontend.
            </Typography>
          </DialogContent>

          <DialogActions>
            <Button onClick={closeDialog}>Cancel</Button>
            <Button variant="contained" onClick={handleSave}>
              Save
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </ThemeProvider>
  );
}

export default App;
