# SauceDemo Automation Requirements

## Project Objective
Automate the core SauceDemo user flows using Playwright JS, including authentication and inventory/product validations.

## Inferred Requirements
These requirements are derived from the current repository structure and implemented tests.

### 1. Authentication
- Support valid login for standard and special users.
- Verify successful navigation to the inventory page after login.
- Validate the locked-out user cannot login and sees the correct error message.
- Validate invalid credential combinations show appropriate error messages.
- Validate blank username/password combinations show required-field errors.

### 2. Inventory Page
- Verify inventory page loads successfully after login.
- Validate the product count is greater than zero.
- Validate product sorting options:
  - Name A to Z
  - Name Z to A
  - Price low to high
  - Price high to low
- Validate product listing data matches the product detail page values:
  - product name
  - product price
  - product description

### 3. Product Detail Page
- Verify navigation from inventory listing to product detail page.
- Verify product details displayed on the detail page match the selected item.

### 4. Problem User Behavior
- Validate that `problem_user` experience differs from normal users, specifically broken product images.

## Test Coverage Mapping
- `src/tests/loginTest.spec.js`
  - Valid login flows
  - Locked out user flow
  - Invalid credentials flow
  - Blank field validation
- `src/tests/inventory.spec.js`
  - Inventory product count
  - Sorting behavior for names and prices
  - Product detail consistency validation
  - Problem user broken image validation
- Page objects:
  - `src/pages/LoginPage.js`
  - `src/pages/InventoryPage.js`
  - `src/pages/ProductDetailPage.js`
- Test data:
  - `src/test-data/loginData.json`

## Implementation Notes
- `LoginPage` handles navigation, login form interaction, and error validation.
- `InventoryPage` handles inventory listing data, sort selection, and product image sources.
- `ProductDetailPage` extracts name, price, and description from the detail view.

## Additions
These items are not currently covered in the repo and are common SauceDemo requirements:
- Add-to-cart and cart management tests
- Checkout flow validation (information, overview, finish)
- Logout flow verification
- Performance glitch-specific behavior checks for `performance_glitch_user`
- Visual or accessibility validation for UI elements
- More granular error handling for `error_user` and `visual_user`


