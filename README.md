# EventTech - Event Management System

A comprehensive full-stack event management platform built with the MERN stack (MongoDB, Express.js, React, Node.js). EventTech streamlines event planning by connecting users with vendors for venues, catering, photography, decoration, and entertainment services.

The site is live at ->  https://eventtech-frontend.onrender.com

## 🚀 Features

### For Users (Event Planners)
- **Browse Services**: Explore vendors across multiple categories (Venue, Catering, Photography, Decoration, Music/DJ, Florist)
- **Smart Cart System**: Add items to cart with quantity management
- **Secure Checkout**: Place orders with Cash or UPI payment options
- **Order Tracking**: View order history and real-time status updates
- **Guest List Management**: Create and manage event guest lists with RSVP tracking
- **User Dashboard**: Centralized view of all orders and activities

### For Vendors
- **Vendor Portal**: Dedicated dashboard to manage services and orders
- **Item Management**: Add, edit, and manage service offerings with pricing
- **Order Visibility**: View and track orders assigned to your services
- **Membership System**: Premium membership tiers with enhanced features

### For Administrators
- **Admin Dashboard**: Comprehensive control panel with analytics
- **Order Management**: View all orders, update statuses, and track payments
- **Vendor Management**: Add new vendors and assign memberships
- **User Management**: View and manage all platform users
- **Analytics & Insights**:
  - Top Categories by order volume
  - Top Vendors by revenue
  - Order status breakdown with percentages
  - Payment method distribution
- **Maintenance Menu**: 
  - Create and manage membership types
  - Assign memberships to vendors
  - User administration (list/delete)

## 🎨 Tech Stack

**Frontend:**
- React.js with Hooks (useState, useEffect, useContext)
- React Router for navigation
- Axios for API calls
- Context API for state management
- Lucide React for icons
- Modern glassmorphism UI design

**Backend:**
- Node.js & Express.js
- MongoDB with Mongoose ODM
- JWT authentication
- bcrypt for password hashing
- Role-based access control (User, Vendor, Admin)

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## ⚙️ Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/Aditya10bit/EventTech.git
cd EventTech
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

Start the backend server:
```bash
node server.js
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```

The application will be available at `http://localhost:5173`

## 🔐 Login Credentials

### Admin Account
- **Email**: `admin@ems.com`
- **Password**: `admin123`
- **Access**: Full system control, analytics, user/vendor management

### Vendor Accounts

**1. Delicious Catering**
- **Email**: `vendor@ems.com`
- **Password**: `vendor123`
- **Category**: Catering

**2. Elite Moments Photography**
- **Email**: `vendor_photo_premium@ems.com`
- **Password**: `vendor123`
- **Category**: Photography

**3. Royal Event Styling**
- **Email**: `vendor_decor_luxury@ems.com`
- **Password**: `vendor123`
- **Category**: Decoration

### User Account
- **Email**: `user@ems.com`
- **Password**: `user123`
- **Access**: Browse services, place orders, manage guest lists

## 🔄 Application Workflow

### User Journey
1. **Registration/Login** → User creates account or logs in
2. **Browse Categories** → Explore services by category (Venue, Catering, Photography, etc.)
3. **View Vendor Items** → Click on vendors to see their service offerings
4. **Add to Cart** → Select items with desired quantities
5. **Checkout** → Review cart, select payment method (Cash/UPI), place order
6. **Track Orders** → Monitor order status in dashboard (Requested → Confirmed → In Progress → Completed)
7. **Manage Guests** → Create guest lists for events with RSVP tracking

### Vendor Journey
1. **Login** → Access vendor portal
2. **Manage Items** → Add/edit service offerings with pricing
3. **View Orders** → See orders containing your services
4. **Track Status** → Monitor order progress and completion

### Admin Journey
1. **Login** → Access admin dashboard
2. **Monitor Analytics** → View insights on categories, vendors, orders, and payments
3. **Manage Orders** → Update order statuses, track payments
4. **Add Vendors** → Onboard new service providers
5. **Assign Memberships** → Create and assign membership tiers to vendors
6. **User Administration** → View and manage platform users

## 📊 Order Status Flow

```
Requested → Confirmed → In Progress → Completed
                ↓
            Cancelled (optional)
```

## 🎯 Key Highlights

- **Role-Based Access Control**: Separate interfaces for Users, Vendors, and Admins
- **Real-Time Analytics**: Live insights into business metrics and trends
- **Responsive Design**: Modern glassmorphism UI with smooth animations
- **Secure Authentication**: JWT-based auth with password hashing
- **Scalable Architecture**: Clean separation of concerns with MVC pattern
- **Data Population**: Comprehensive seeding with realistic vendor and item data

## 📁 Project Structure

```
EventTech/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components (Navbar, etc.)
│   │   ├── pages/         # Page components (Login, Dashboard, etc.)
│   │   ├── context/       # Context API (AuthContext)
│   │   ├── services/      # API service layer
│   │   └── App.jsx        # Main app component
│   └── package.json
│
├── server/                # Node.js backend
│   ├── controllers/       # Business logic
│   ├── models/           # Mongoose schemas
│   ├── routes/           # API routes
│   ├── middleware/       # Auth & error handling
│   └── server.js         # Entry point
│
└── README.md
```

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Orders
- `GET /api/orders` - Get all orders (Admin)
- `GET /api/orders/myorders` - Get user's orders
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id/status` - Update order status (Admin)

### Vendors
- `GET /api/vendors` - Get all vendors
- `GET /api/vendors/:id` - Get vendor by ID
- `POST /api/vendors` - Add new vendor (Admin)

### Items
- `GET /api/items` - Get all items
- `GET /api/items/vendor/:vendorId` - Get items by vendor
- `POST /api/items` - Add new item (Vendor)

### Memberships
- `GET /api/memberships` - Get all membership types (Admin)
- `POST /api/memberships` - Create membership type (Admin)
- `POST /api/memberships/assign` - Assign membership to vendor (Admin)

### Users
- `GET /api/users` - Get all users (Admin)
- `DELETE /api/users/:id` - Delete user (Admin)

### Guest Lists
- `GET /api/guests` - Get user's guest lists
- `POST /api/guests` - Create new guest list
- `PUT /api/guests/:id` - Update guest list

## 🎨 Design Features

- **Glassmorphism UI**: Modern frosted glass effect with backdrop blur
- **Gradient Accents**: Purple-pink gradient theme throughout
- **Smooth Animations**: Hover effects and transitions
- **Responsive Layout**: Works seamlessly on desktop and mobile
- **Color-Coded Status**: Visual indicators for order statuses
- **Progress Bars**: Visual analytics with gradient progress indicators

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Protected routes with middleware
- Role-based authorization
- Environment variable protection

## 🚀 Future Enhancements

- Email notifications for order updates
- Advanced search and filtering
- Vendor ratings and reviews
- Payment gateway integration
- Real-time chat support
- Mobile app version

## 👨‍💻 Developer

**Aditya Das**
- GitHub: [@Aditya10bit](https://github.com/Aditya10bit)

## OUTPUT 💻

<img width="1484" height="846" alt="Screenshot 2026-02-11 191520" src="https://github.com/user-attachments/assets/b54ab61a-e2a5-474d-a7cc-bcad5ab292bf" />
<img width="1911" height="927" alt="Screenshot 2026-02-11 191549" src="https://github.com/user-attachments/assets/464e5998-90d0-418a-95e7-c72cb14d8246" />
<img width="1867" height="907" alt="Screenshot 2026-02-11 191603" src="https://github.com/user-attachments/assets/c4674780-a0c2-4f75-8923-1feafa6835be" />
<img width="1901" height="890" alt="Screenshot 2026-02-11 191618" src="https://github.com/user-attachments/assets/2cbd6a26-e65d-46e4-be12-65be9e60ec7d" />
<img width="1858" height="909" alt="Screenshot 2026-02-11 191641" src="https://github.com/user-attachments/assets/06dc4336-8347-4baa-b8a2-ac5295e621d3" />
<img width="1872" height="722" alt="Screenshot 2026-02-11 191803" src="https://github.com/user-attachments/assets/f3efc2bd-6df7-4598-989d-dbf72a0db4bc" />
<img width="1892" height="925" alt="Screenshot 2026-02-11 191836" src="https://github.com/user-attachments/assets/e9637397-0963-47d2-a2c7-6c2fa3b586f3" />
<img width="1875" height="909" alt="Screenshot 2026-02-11 191854" src="https://github.com/user-attachments/assets/2f995975-6ba5-4060-a539-aa8c453d5a88" />
<img width="1102" height="687" alt="Screenshot 2026-02-11 191909" src="https://github.com/user-attachments/assets/0084de70-9a0c-4fad-ae07-7d8654e95094" />
<img width="1565" height="762" alt="Screenshot 2026-02-11 191933" src="https://github.com/user-attachments/assets/d3230c80-d18c-4011-9de3-115087123278" />
<img width="1472" height="623" alt="Screenshot 2026-02-11 191955" src="https://github.com/user-attachments/assets/61336e61-23e2-4c97-bd36-44fcab4582f6" />
<img width="1337" height="830" alt="Screenshot 2026-02-11 192005" src="https://github.com/user-attachments/assets/10f833cc-a3fa-4cdb-87ee-b7dc9cfa8e27" />
<img width="1077" height="751" alt="Screenshot 2026-02-11 192017" src="https://github.com/user-attachments/assets/3358a83f-1346-4648-bcc8-d30e6ce5b396" />





---

**Built with ❤️ using the MERN Stack**
