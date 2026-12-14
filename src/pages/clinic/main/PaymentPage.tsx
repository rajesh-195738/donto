import { useState } from "react";
import { post } from "aws-amplify/api";
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  CssBaseline,
  Divider,
} from "@mui/material";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import PaymentsIcon from "@mui/icons-material/Payments";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import ReceiptIcon from "@mui/icons-material/Receipt";

const APPBAR = 50;

/* ================= PLAN CARD ================= */
const PlanCard = ({ plan, selected, onSelect }: any) => (
  <Paper
    onClick={() => onSelect(plan)}
    sx={{
      p: 3,
      borderRadius: 3,
      cursor: "pointer",
      border: selected ? "2px solid #6366f1" : "1px solid #e5e7eb",
      transition: "0.25s",
      "&:hover": {
        transform: "translateY(-5px)",
        boxShadow: 6,
      },
    }}
  >
    <Typography variant="h6" fontWeight={700}>
      {plan.name}
    </Typography>

    <Typography variant="h4" color="primary" mt={1}>
      ₹{plan.price}
    </Typography>

    <Box mt={2}>
      {plan.features.map((f: string, i: number) => (
        <Typography key={i}>• {f}</Typography>
      ))}
    </Box>
  </Paper>
);

/* ================= SECTION CARD ================= */
const SectionCard = ({ title, icon, children }: any) => (
  <Paper
    elevation={0}
    sx={{
      p: 2,
      borderRadius: 2,
      border: "1px solid #e5e7eb",
      height: "100%",
    }}
  >
    <Box display="flex" alignItems="center" gap={1} mb={1}>
      {icon}
      <Typography fontWeight={600}>{title}</Typography>
    </Box>
    <Divider sx={{ mb: 2 }} />
    {children}
  </Paper>
);

const PaymentPage = () => {
  const [selectedPlan, setSelectedPlan] = useState<any>(null);

  const plans = [
    {
      id: "basic",
      name: "Basic",
      price: 499,
      features: ["1 Clinic", "7 Days Access", "Basic Support"],
    },
    {
      id: "pro",
      name: "Pro",
      price: 999,
      features: ["5 Clinics", "30 Days Access", "Priority Support"],
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: 1999,
      features: ["Unlimited Clinics", "Custom Access", "24/7 Support"],
    },
  ];

const handlePayment = async () => {
  try {
    if (!selectedPlan) {
      alert("Select a plan first");
      return;
    }

    // Razorpay key comes from .env (VITE_RAZORPAY_KEY_ID). Leave it empty to
    // turn payments off (local testing without Razorpay).
    const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!razorpayKey) {
      alert("Payments are disabled in this environment (no Razorpay key set).");
      return;
    }

    // Endpoint comes from the Amplify config (paymentapi), not a hardcoded URL.
    const createOrder = post({
      apiName: "paymentapi",
      path: "/create-order",
      options: {
        body: { amount: selectedPlan.price },
      },
    });
    const { body: orderBody } = await createOrder.response;
    const order = (await orderBody.json()) as any;

    const options = {
      key: razorpayKey,
      amount: order.amount,
      currency: "INR",
      name: "Donto.in",
      description: selectedPlan.name,
      order_id: order.id,

      handler: async function (response: any) {
        console.log("Payment Success:", response);

        // Endpoint comes from the Amplify config (paymentverifyapi).
        const verifyPayment = post({
          apiName: "paymentverifyapi",
          path: "/verify-payment",
          options: {
            body: response,
          },
        });
        const { body: verifyBody } = await verifyPayment.response;
        const data = (await verifyBody.json()) as any;

        if (data.success) {
          alert("Payment Verified ✅");
        } else {
          alert("Payment verification failed ❌");
        }
      },

      modal: {
        ondismiss: function () {
          console.log("Payment cancelled");
        },
      },

      prefill: {
        name: "Clinic User",
        email: "test@example.com",
      },

      theme: {
        color: "#6366f1",
      },
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  } catch (err) {
    console.error("Payment error", err);
  }
};

  return (
    <>
      <CssBaseline />
      <Box
        sx={{
          pt: `${APPBAR}px`,
          minHeight: "100vh",
          backgroundImage: "url('/background.svg')",
          backgroundSize: "cover",
        }}
      >
        <Container maxWidth={false} sx={{ mt: 4, mb: 4 }}>
          
          {/* 🔥 HERO HEADER */}
          <Box
            sx={{
              mb: 4,
              borderRadius: 3,
              p: 3,
              background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
              color: "#fff",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Box>
              <Typography variant="h4" fontWeight={700}>
                Billing & Subscription
              </Typography>
              <Typography sx={{ opacity: 0.9, mt: 1 }}>
                Manage your clinic plans and payments
              </Typography>
            </Box>

            <Button
              variant="contained"
              startIcon={<ReceiptIcon />}
              sx={{
                background: "rgba(255,255,255,0.2)",
                color: "#fff",
              }}
            >
              View Invoices
            </Button>
          </Box>

          {/* 💳 CURRENT PLAN */}
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Paper
                sx={{
                  p: 3,
                  borderRadius: 3,
                  background: "linear-gradient(135deg,#E0F2FE,#BAE6FD)",
                }}
              >
                <Typography>Current Plan</Typography>
                <Typography variant="h5" fontWeight={700}>
                  Pro Plan
                </Typography>
                <Typography mt={1}>Valid till: 30 Apr 2026</Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper
                sx={{
                  p: 3,
                  borderRadius: 3,
                  background: "linear-gradient(135deg,#ECFDF5,#A7F3D0)",
                }}
              >
                <Typography>Total Payments</Typography>
                <Typography variant="h5" fontWeight={700}>
                  ₹12,500
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper
                sx={{
                  p: 3,
                  borderRadius: 3,
                  background: "linear-gradient(135deg,#FEF2F2,#FECACA)",
                }}
              >
                <Typography>Status</Typography>
                <Typography variant="h5" fontWeight={700}>
                  Active
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          {/* 💎 PLAN SELECTION */}
          <Grid container spacing={2} mt={2}>
            <Grid item xs={12}>
              <SectionCard
                title="Choose Your Plan"
                icon={<WorkspacePremiumIcon />}
              >
                <Grid container spacing={2}>
                  {plans.map((plan) => (
                    <Grid item xs={12} md={4} key={plan.id}>
                      <PlanCard
                        plan={plan}
                        selected={selectedPlan?.id === plan.id}
                        onSelect={setSelectedPlan}
                      />
                    </Grid>
                  ))}
                </Grid>
              </SectionCard>
            </Grid>
          </Grid>

          {/* 💰 PAYMENT SUMMARY */}
          <Grid container spacing={2} mt={2}>
            <Grid item xs={12} md={6}>
              <SectionCard title="Payment Summary" icon={<PaymentsIcon />}>
                {selectedPlan ? (
                  <>
                    <Typography>
                      Plan: <b>{selectedPlan.name}</b>
                    </Typography>
                    <Typography>
                      Amount: <b>₹{selectedPlan.price}</b>
                    </Typography>
                  </>
                ) : (
                  <Typography>Select a plan</Typography>
                )}
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={6}>
              <SectionCard title="Proceed Payment" icon={<CreditCardIcon />}>
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={handlePayment}
                >
                  Pay Now
                </Button>
              </SectionCard>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </>
  );
};

export default PaymentPage;