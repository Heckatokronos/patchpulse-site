"use client";

import React from "react";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function Modal({ title, onClose, children }: ModalProps) {
  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          fontSize: "1.02rem",
          fontWeight: 600,
          pb: 1.5,
        }}
      >
        <span>{title}</span>
        <IconButton
          onClick={onClose}
          size="small"
          aria-label="Закрыть"
          sx={{
            color: "text.secondary",
            border: "1px solid #2d3548",
            borderRadius: "7px",
            width: 30,
            height: 30,
            fontSize: "0.9rem",
          }}
        >
          ✕
        </IconButton>
      </DialogTitle>
      <DialogContent
        dividers
        sx={{
          borderColor: "#1f2533",
          color: "text.secondary",
          fontSize: "0.88rem",
          display: "flex",
          flexDirection: "column",
          gap: 1.25,
          "& strong": { color: "text.primary", fontWeight: 500 },
        }}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
}
