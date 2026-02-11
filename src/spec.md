# Specification

## Summary
**Goal:** Enable the owner/admin to manage product stock availability (in-stock vs out-of-stock).

**Planned changes:**
- Add admin/owner controls to toggle each product’s availability between in-stock and out-of-stock.
- Persist and display the availability status across the app for shoppers.
- Keep backend as a single Motoko actor, adding state migration only if required for upgrade compatibility.

**User-visible outcome:** The owner/admin can mark products as in-stock or out-of-stock, and shoppers can see which products are available.
