
import { useEffect, useState } from "react";
import { auth } from "./firebase";
import { API_URL, readErrorMessage } from "./api";

import {
  Box,
  Button,
  Typography,
  TextField,
  Stack,
  Paper,
  Alert,
  Divider,
  Chip,
  CircularProgress,
  Avatar
} from "@mui/material";

function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export default function ProductQuestions({ product, user }) {

  const [questions, setQuestions] = useState([]);
  const [question, setQuestion] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [failedImageUrl, setFailedImageUrl] = useState(null);
  const imageError = failedImageUrl === product.imageUrl;

  const API = `${API_URL}/products/${product.id}/questions`;

  // Load product questions
  async function loadQuestions() {

    setLoading(true);
    setError("");

    try {

      const response = await fetch(API, {
        headers: {
          Accept: "application/json"
        }
      });

      if (!response.ok) {
        throw new Error("Could not load questions.");
      }

      const data = await response.json();

      setQuestions(data);

    } catch (err) {

      setError(err.message);

    } finally {

      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuestions();
  }, [product.id]);

  // Submit a new customer question
  async function sendQuestion() {

    if (sending) return;

    setError("");
    setSuccess("");

    if (!auth.currentUser || !user) {
      setError("Please log in to ask a question.");
      return;
    }

    if (!question.trim()) {
      setError("The question cannot be empty.");
      return;
    }

    if (question.trim().length > 1000) {
      setError("Your question must not exceed 1,000 characters.");
      return;
    }

    setSending(true);

    try {

      const token = await auth.currentUser.getIdToken();

      const response = await fetch(API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          productId: product.id,
          question: question.trim()
        })
      });

          if (!response.ok) {
        throw new Error(
          await readErrorMessage(
            response,
            `Could not submit the question. HTTP: ${response.status}`
          )
        );
      }

      setQuestion("");
      setSuccess("Your question was submitted successfully.");

      await loadQuestions();

    } catch (err) {

      setError(err.message);

    } finally {

      setSending(false);
    }
  }

  const answeredCount = questions.filter(
    (item) => item.answer
  ).length;

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, md: 4 },
        borderRadius: 4,
        bgcolor: "#141624",
        border: "1px solid #292c3e",
        color: "#f5f3ff"
      }}
    >

      <Stack spacing={3}>

        {/* Section heading */}
        <Box>

          <Typography
            variant="caption"
            sx={{
              color: "#a78bfa",
              letterSpacing: 2,
              fontWeight: 800
            }}
          >
            RETROVAULT COMMUNITY
          </Typography>

          <Typography
            variant="h4"
            fontWeight={900}
            sx={{ mt: 1 }}
          >
            Questions & Answers
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ mt: 1 }}
          >
            Ask us anything about this product.
          </Typography>

        </Box>

        {/* Product information */}
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            bgcolor: "#10121f",
            borderRadius: 3,
            border: "1px solid #49366e"
          }}
        >

          <Stack
            direction="row"
            spacing={2}
            sx={{ alignItems: "center" }}
          >

            <Box
              sx={{
                width: { xs: 75, sm: 110 },
                height: { xs: 75, sm: 110 },
                flexShrink: 0,
                bgcolor: "#251d40",
                borderRadius: 3,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                p: 1
              }}
            >

              {product.imageUrl && !imageError ? (

                <Box
                  component="img"
                  src={product.imageUrl}
                  alt={product.name}
                  onError={() => setFailedImageUrl(product.imageUrl)}
                  sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain"
                  }}
                />

              ) : (

                <Typography sx={{ fontSize: 42 }}>
                  🎮
                </Typography>

              )}

            </Box>

            <Box sx={{ minWidth: 0 }}>

              <Chip
                label={product.era}
                size="small"
                sx={{
                  bgcolor: "#382350",
                  color: "#d8b4fe",
                  mb: 1
                }}
              />

              <Typography
                variant="h6"
                fontWeight={800}
              >
                {product.name}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                {product.description}
              </Typography>

            </Box>

          </Stack>

        </Paper>

        {/* Statistics */}
        {!loading && !error && (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(3, 1fr)"
              },
              gap: 2
            }}
          >

            {[
              {
                title: "Total Questions",
                value: questions.length,
                color: "#c4b5fd"
              },
              {
                title: "Answered",
                value: answeredCount,
                color: "#34d399"
              },
              {
                title: "Awaiting Answer",
                value: questions.length - answeredCount,
                color: "#fbbf24"
              }
            ].map((item) => (

              <Paper
                key={item.title}
                sx={{
                  p: 2,
                  bgcolor: "#10121f",
                  borderRadius: 3
                }}
              >

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  {item.title}
                </Typography>

                <Typography
                  variant="h4"
                  fontWeight={900}
                  sx={{ color: item.color }}
                >
                  {item.value}
                </Typography>

              </Paper>

            ))}

          </Box>
        )}

        {error && (
          <Alert severity="error">
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success">
            {success}
          </Alert>
        )}

        {/* Question form */}
        {user ? (

          <Paper
            sx={{
              p: { xs: 2, sm: 3 },
              bgcolor: "#10121f",
              borderRadius: 3
            }}
          >

            <Stack spacing={2}>

              <Typography
                variant="h6"
                fontWeight={800}
              >
                💬 Ask a Question
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Learn more about product features, compatibility
                and included items.
              </Typography>

              <TextField
                label="Your Question"
                placeholder="What would you like to know about this product?"
                multiline
                rows={4}
                fullWidth
                disabled={sending}
                value={question}
                onChange={(event) =>
                  setQuestion(event.target.value)
                }
                slotProps={{
                  htmlInput: {
                    maxLength: 1000
                  }
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    bgcolor: "#090b14"
                  }
                }}
              />

              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ textAlign: "right" }}
              >
                {question.length} / 1000
              </Typography>

              <Button
                variant="contained"
                size="large"
                onClick={sendQuestion}
                disabled={sending || !question.trim()}
                sx={{ py: 1.5 }}
              >
                {sending ? (
                  <CircularProgress
                    size={23}
                    color="inherit"
                  />
                ) : (
                  "Submit Question →"
                )}
              </Button>

            </Stack>
          </Paper>

        ) : (

          <Paper
            sx={{
              p: 3,
              textAlign: "center",
              bgcolor: "#10121f",
              borderRadius: 3
            }}
          >

            <Typography sx={{ fontSize: 36 }}>
              🔒
            </Typography>

            <Typography fontWeight={800}>
              You can ask a question too
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1 }}
            >
              Log in through My Account
              to submit a question.
            </Typography>

          </Paper>

        )}

        <Divider />

        {/* Customer questions heading */}
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 2
          }}
        >

          <Box>

            <Typography
              variant="h5"
              fontWeight={900}
            >
              Customer Questions
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1 }}
            >
              Questions and answers about this product.
            </Typography>

          </Box>

          <Button
            variant="outlined"
            onClick={loadQuestions}
            disabled={loading || sending}
          >
            Refresh
          </Button>

        </Stack>

        {loading ? (

          <Box sx={{ py: 5, textAlign: "center" }}>

            <CircularProgress size={32} />

            <Typography
              color="text.secondary"
              sx={{ mt: 2 }}
            >
              Loading questions...
            </Typography>

          </Box>

        ) : error && questions.length === 0 ? (

          <Typography color="text.secondary">
            Unable to display questions. Please try again.
          </Typography>

        ) : questions.length === 0 ? (

          <Box
            sx={{
              py: 5,
              px: 2,
              bgcolor: "#10121f",
              borderRadius: 3,
              textAlign: "center"
            }}
          >

            <Typography sx={{ fontSize: 48 }}>
              💬
            </Typography>

            <Typography
              fontWeight={800}
              sx={{ mt: 1 }}
            >
              No questions yet.
            </Typography>

            <Typography
              color="text.secondary"
              variant="body2"
              sx={{ mt: 1 }}
            >
              Be the first to ask a question about this product.
            </Typography>

          </Box>

        ) : (

          questions.map((item) => (

            <Paper
              key={item.id}
              elevation={0}
              sx={{
                p: { xs: 2, sm: 3 },
                bgcolor: "#10121f",
                borderRadius: 3,
                border: "1px solid #292c3e"
              }}
            >

              <Stack spacing={2}>

                {/* Customer information */}
                <Stack
                  direction="row"
                  spacing={1.5}
                  sx={{
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1
                  }}
                >

                  <Avatar
                    sx={{
                      bgcolor: "#382350",
                      color: "#d8b4fe",
                      width: 42,
                      height: 42
                    }}
                  >
                    C
                  </Avatar>

                  <Box sx={{ flexGrow: 1 }}>

                    <Typography fontWeight={800}>
                      Customer Question
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      {formatDate(item.createdAt)}
                    </Typography>

                  </Box>

                  <Chip
                    size="small"
                    label={
                      item.answer
                        ? "✓ Answered"
                        : "Awaiting Answer"
                    }
                    sx={{
                      bgcolor: item.answer
                        ? "#12352e"
                        : "#3b3020",
                      color: item.answer
                        ? "#34d399"
                        : "#fbbf24",
                      fontWeight: 800
                    }}
                  />

                </Stack>

                {/* Customer question */}
                <Typography
                  sx={{
                    lineHeight: 1.8,
                    overflowWrap: "anywhere",
                    whiteSpace: "pre-wrap"
                  }}
                >
                  {item.question}
                </Typography>

                {/* Admin answer */}
                {item.answer ? (

                  <Box
                    sx={{
                      bgcolor: "#1c1733",
                      borderRadius: 2,
                      borderLeft: "3px solid #8b5cf6",
                      p: 2.5
                    }}
                  >

                    <Stack
                      direction="row"
                      spacing={1.5}
                      sx={{
                        alignItems: "center",
                        mb: 2
                      }}
                    >

                      <Avatar
                        sx={{
                          bgcolor: "#382350",
                          color: "#c4b5fd",
                          width: 35,
                          height: 35,
                          fontSize: 18
                        }}
                      >
                        R
                      </Avatar>

                      <Box>

                        <Typography
                          fontWeight={800}
                          sx={{ color: "#c4b5fd" }}
                        >
                          RetroVault
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          Store Response
                          {item.answeredAt
                            ? ` · ${formatDate(item.answeredAt)}`
                            : ""}
                        </Typography>

                      </Box>

                    </Stack>

                    <Typography
                      sx={{
                        color: "#e5dfff",
                        lineHeight: 1.8,
                        overflowWrap: "anywhere",
                        whiteSpace: "pre-wrap"
                      }}
                    >
                      {item.answer}
                    </Typography>

                  </Box>

                ) : (

                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: "#fbbf240a",
                      border: "1px dashed #fbbf2430"
                    }}
                  >

                    <Typography
                      variant="body2"
                      sx={{ color: "#fbbf24" }}
                    >
                      The store has not answered this question yet.
                    </Typography>

                  </Box>

                )}

              </Stack>
            </Paper>

          ))

        )}

      </Stack>

    </Paper>
  );
}
