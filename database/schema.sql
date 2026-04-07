-- ############################################################################
-- نظام محاسبي مبسط (استخدام فردي) مصمم لـ Supabase / PostgreSQL
-- لغة النظام: العربية
-- ############################################################################

-- تمديدات PostgreSQL المطلوبة
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ############################################################################
-- 1. إدارة المستخدمين (User Management)
-- ############################################################################

-- جدول المستخدمين (يرتبط بـ auth.users في Supabase)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    role TEXT CHECK (role IN (
'admin', 'accountant', 'sales', 'purchasing', 'viewer')) DEFAULT 'viewer',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ############################################################################
-- 2. الأصناف والمخزون (Products & Inventory)
-- ############################################################################

-- الأصناف والخدمات
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sku TEXT, -- رمز الصنف
    name_ar TEXT NOT NULL,
    name_en TEXT,
    description TEXT,
    unit_of_measure TEXT, -- وحدة القياس (مثلاً: قطعة، كرتون، متر)
    sale_price DECIMAL(18, 4) DEFAULT 0, -- سعر البيع الافتراضي
    purchase_price DECIMAL(18, 4) DEFAULT 0, -- سعر الشراء الافتراضي
    current_stock DECIMAL(18, 4) DEFAULT 0, -- الكمية الحالية في المخزون
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ############################################################################
-- 3. جهات الاتصال (العملاء والموردون)
-- ############################################################################

CREATE TABLE contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name_ar TEXT NOT NULL,
    name_en TEXT,
    contact_type TEXT CHECK (contact_type IN (
'customer', 'vendor', 'both')) DEFAULT 'customer', -- نوع جهة الاتصال
    email TEXT,
    phone TEXT,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ############################################################################
-- 4. المحاسبة العامة (General Ledger - Simplified)
-- ############################################################################

-- أنواع الحسابات (أصول، خصوم، إلخ)
CREATE TABLE account_types (
    id SERIAL PRIMARY KEY,
    name_ar TEXT NOT NULL,
    name_en TEXT NOT NULL,
    normal_balance TEXT CHECK (normal_balance IN (
'debit', 'credit')) -- طبيعة الحساب (مدين/دائن)
);

-- شجرة الحسابات (Chart of Accounts)
CREATE TABLE chart_of_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT NOT NULL, -- كود الحساب (مثلاً 10101)
    name_ar TEXT NOT NULL,
    name_en TEXT,
    account_type_id INTEGER REFERENCES account_types(id),
    parent_id UUID REFERENCES chart_of_accounts(id), -- للحسابات الأب (هيكلية شجرية)
    is_group BOOLEAN DEFAULT FALSE, -- هل هو حساب رئيسي (تجميعي) أم فرعي (للقيود)
    level INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(code)
);

-- المعاملات المالية (Transactions - بديل مبسط لقيود اليومية)
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    description TEXT,
    debit_account_id UUID REFERENCES chart_of_accounts(id),
    credit_account_id UUID REFERENCES chart_of_accounts(id),
    amount DECIMAL(18, 4) NOT NULL,
    reference_type TEXT, -- مثلاً: 'sales_invoice', 'purchase_bill', 'payment'
    reference_id UUID,   -- معرف السجل المرتبط (فاتورة، سند دفع)
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ############################################################################
-- 5. المبيعات (Sales)
-- ############################################################################

-- فواتير المبيعات (Sales Invoices)
CREATE TABLE sales_invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES contacts(id),
    invoice_number TEXT NOT NULL, -- رقم الفاتورة
    invoice_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE,
    total_amount DECIMAL(18, 4) DEFAULT 0, -- إجمالي الفاتورة
    status TEXT CHECK (status IN (
'draft', 'issued', 'paid', 'partially_paid', 'cancelled')) DEFAULT 'draft',
    notes TEXT,
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- تفاصيل فواتير المبيعات (Sales Invoice Items)
CREATE TABLE sales_invoice_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sales_invoice_id UUID REFERENCES sales_invoices(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    quantity DECIMAL(18, 4) NOT NULL,
    unit_price DECIMAL(18, 4) NOT NULL,
    line_total DECIMAL(18, 4) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ############################################################################
-- 6. المشتريات (Purchases)
-- ############################################################################

-- فواتير المشتريات (Purchase Bills)
CREATE TABLE purchase_bills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID REFERENCES contacts(id),
    bill_number TEXT NOT NULL, -- رقم فاتورة المورد
    bill_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE,
    total_amount DECIMAL(18, 4) DEFAULT 0, -- إجمالي الفاتورة
    status TEXT CHECK (status IN (
'draft', 'received', 'paid', 'partially_paid', 'cancelled')) DEFAULT 'draft',
    notes TEXT,
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- تفاصيل فواتير المشتريات (Purchase Bill Items)
CREATE TABLE purchase_bill_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    purchase_bill_id UUID REFERENCES purchase_bills(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    quantity DECIMAL(18, 4) NOT NULL,
    unit_price DECIMAL(18, 4) NOT NULL,
    line_total DECIMAL(18, 4) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ############################################################################
-- 7. المدفوعات (Payments)
-- ############################################################################

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_type TEXT CHECK (payment_type IN (
'inbound', 'outbound')), -- قبض أو صرف
    payment_method TEXT CHECK (payment_method IN (
'cash', 'bank_transfer', 'check', 'card')), -- طريقة الدفع
    contact_id UUID REFERENCES contacts(id), -- العميل أو المورد
    amount DECIMAL(18, 4) NOT NULL,
    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    reference_number TEXT, -- رقم مرجعي للدفع (مثلاً: رقم الشيك، رقم التحويل)
    description TEXT,
    status TEXT CHECK (status IN (
'pending', 'completed', 'cancelled')) DEFAULT 'completed',
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ############################################################################
-- 8. الأمان والرقابة (Security & Audit)
-- ############################################################################

-- سجل التدقيق
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id),
    action TEXT NOT NULL, -- مثلاً: INSERT, UPDATE, DELETE
    table_name TEXT NOT NULL,
    record_id UUID,
    old_data JSONB,
    new_data JSONB,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ############################################################################
-- تفعيل أمان مستوى الصف (Row Level Security - RLS)
-- ############################################################################

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE chart_of_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_bill_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- سياسة الوصول الافتراضية: يمكن للمستخدم الوصول لبياناته فقط (للاستخدام الفردي)
-- ملاحظة: يجب تعريف السياسات بناءً على auth.uid()

-- مثال لسياسة RLS (يجب تكرارها وتعديلها لكل جدول)
CREATE POLICY "Allow all access for authenticated users" ON products
    FOR ALL USING (auth.role() = 'authenticated');

-- سياسة خاصة بجدول profiles لضمان أن كل مستخدم يمكنه رؤية ملفه الشخصي فقط
CREATE POLICY "Users can view and update their own profile" ON profiles
    FOR ALL USING (id = auth.uid());

-- ############################################################################
-- دوال مساعدة (Helper Functions & Triggers)
-- ############################################################################

-- دالة لتحديث حقل updated_at تلقائياً
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_modtime BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_products_modtime BEFORE UPDATE ON products FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_contacts_modtime BEFORE UPDATE ON contacts FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_sales_invoices_modtime BEFORE UPDATE ON sales_invoices FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_purchase_bills_modtime BEFORE UPDATE ON purchase_bills FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- دالة لتحديث المخزون عند إضافة/تعديل/حذف بنود فاتورة مبيعات
CREATE OR REPLACE FUNCTION update_stock_on_sales_invoice_item_change()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE products
        SET current_stock = current_stock - NEW.quantity
        WHERE id = NEW.product_id;
    ELSIF TG_OP = 'UPDATE' THEN
        UPDATE products
        SET current_stock = current_stock - (NEW.quantity - OLD.quantity)
        WHERE id = NEW.product_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE products
        SET current_stock = current_stock + OLD.quantity
        WHERE id = OLD.product_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_stock_sales_item
AFTER INSERT OR UPDATE OR DELETE ON sales_invoice_items
FOR EACH ROW EXECUTE FUNCTION update_stock_on_sales_invoice_item_change();

-- دالة لتحديث المخزون عند إضافة/تعديل/حذف بنود فاتورة مشتريات
CREATE OR REPLACE FUNCTION update_stock_on_purchase_bill_item_change()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE products
        SET current_stock = current_stock + NEW.quantity
        WHERE id = NEW.product_id;
    ELSIF TG_OP = 'UPDATE' THEN
        UPDATE products
        SET current_stock = current_stock + (NEW.quantity - OLD.quantity)
        WHERE id = NEW.product_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE products
        SET current_stock = current_stock - OLD.quantity
        WHERE id = OLD.product_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_stock_purchase_item
AFTER INSERT OR UPDATE OR DELETE ON purchase_bill_items
FOR EACH ROW EXECUTE FUNCTION update_stock_on_purchase_bill_item_change();

-- دالة لتحديث إجمالي فاتورة المبيعات عند تغيير بنودها
CREATE OR REPLACE FUNCTION update_sales_invoice_total()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE sales_invoices
    SET total_amount = (SELECT COALESCE(SUM(line_total), 0) FROM sales_invoice_items WHERE sales_invoice_id = NEW.sales_invoice_id)
    WHERE id = NEW.sales_invoice_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_sales_invoice_total
AFTER INSERT OR UPDATE OR DELETE ON sales_invoice_items
FOR EACH ROW EXECUTE FUNCTION update_sales_invoice_total();

-- دالة لتحديث إجمالي فاتورة المشتريات عند تغيير بنودها
CREATE OR REPLACE FUNCTION update_purchase_bill_total()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE purchase_bills
    SET total_amount = (SELECT COALESCE(SUM(line_total), 0) FROM purchase_bill_items WHERE purchase_bill_id = NEW.purchase_bill_id)
    WHERE id = NEW.purchase_bill_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_purchase_bill_total
AFTER INSERT OR UPDATE OR DELETE ON purchase_bill_items
FOR EACH ROW EXECUTE FUNCTION update_purchase_bill_total();

-- دالة لإنشاء قيد محاسبي (transaction) عند إنشاء فاتورة مبيعات
CREATE OR REPLACE FUNCTION create_sales_invoice_transactions()
RETURNS TRIGGER AS $$
DECLARE
    v_sales_account_id UUID;
    v_ar_account_id UUID;
BEGIN
    -- افترض أن لديك حسابات محددة للمبيعات والذمم المدينة في شجرة الحسابات
    SELECT id INTO v_sales_account_id FROM chart_of_accounts WHERE code = '4000' LIMIT 1; -- حساب الإيرادات
    SELECT id INTO v_ar_account_id FROM chart_of_accounts WHERE code = '1200' LIMIT 1; -- حساب الذمم المدينة

    IF v_sales_account_id IS NULL OR v_ar_account_id IS NULL THEN
        RAISE EXCEPTION 'Sales or Accounts Receivable GL accounts not found. Please configure chart_of_accounts.';
    END IF;

    INSERT INTO transactions (transaction_date, description, debit_account_id, credit_account_id, amount, reference_type, reference_id, created_by)
    VALUES (NEW.invoice_date, 'فاتورة مبيعات رقم ' || NEW.invoice_number, v_ar_account_id, v_sales_account_id, NEW.total_amount, 'sales_invoice', NEW.id, NEW.created_by);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_create_sales_invoice_transactions
AFTER INSERT ON sales_invoices
FOR EACH ROW EXECUTE FUNCTION create_sales_invoice_transactions();

-- دالة لإنشاء قيد محاسبي (transaction) عند إنشاء فاتورة مشتريات
CREATE OR REPLACE FUNCTION create_purchase_bill_transactions()
RETURNS TRIGGER AS $$
DECLARE
    v_purchases_account_id UUID;
    v_ap_account_id UUID;
BEGIN
    -- افترض أن لديك حسابات محددة للمشتريات والذمم الدائنة في شجرة الحسابات
    SELECT id INTO v_purchases_account_id FROM chart_of_accounts WHERE code = '5000' LIMIT 1; -- حساب المشتريات
    SELECT id INTO v_ap_account_id FROM chart_of_accounts WHERE code = '2100' LIMIT 1; -- حساب الذمم الدائنة

    IF v_purchases_account_id IS NULL OR v_ap_account_id IS NULL THEN
        RAISE EXCEPTION 'Purchases or Accounts Payable GL accounts not found. Please configure chart_of_accounts.';
    END IF;

    INSERT INTO transactions (transaction_date, description, debit_account_id, credit_account_id, amount, reference_type, reference_id, created_by)
    VALUES (NEW.bill_date, 'فاتورة مشتريات رقم ' || NEW.bill_number, v_purchases_account_id, v_ap_account_id, NEW.total_amount, 'purchase_bill', NEW.id, NEW.created_by);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_create_purchase_bill_transactions
AFTER INSERT ON purchase_bills
FOR EACH ROW EXECUTE FUNCTION create_purchase_bill_transactions();

-- دالة لإنشاء قيد محاسبي (transaction) عند إتمام عملية دفع
CREATE OR REPLACE FUNCTION create_payment_transactions()
RETURNS TRIGGER AS $$
DECLARE
    v_cash_bank_account_id UUID;
    v_ar_account_id UUID;
    v_ap_account_id UUID;
BEGIN
    -- افترض أن لديك حسابات محددة للنقدية/البنك والذمم المدينة/الدائنة
    -- يجب أن يكون هناك طريقة لتحديد حساب النقدية/البنك الصحيح (مثلاً من إعدادات النظام أو من جدول bank_accounts إذا كان موجوداً)
    SELECT id INTO v_cash_bank_account_id FROM chart_of_accounts WHERE code = '1100' LIMIT 1; -- حساب النقدية/البنك
    SELECT id INTO v_ar_account_id FROM chart_of_accounts WHERE code = '1200' LIMIT 1; -- حساب الذمم المدينة
    SELECT id INTO v_ap_account_id FROM chart_of_accounts WHERE code = '2100' LIMIT 1; -- حساب الذمم الدائنة

    IF v_cash_bank_account_id IS NULL OR v_ar_account_id IS NULL OR v_ap_account_id IS NULL THEN
        RAISE EXCEPTION 'Cash/Bank, AR, or AP GL accounts not found. Please configure chart_of_accounts.';
    END IF;

    IF NEW.payment_type = 'inbound' THEN -- قبض من عميل
        INSERT INTO transactions (transaction_date, description, debit_account_id, credit_account_id, amount, reference_type, reference_id, created_by)
        VALUES (NEW.payment_date, 'سند قبض من العميل ' || NEW.contact_id, v_cash_bank_account_id, v_ar_account_id, NEW.amount, 'payment', NEW.id, NEW.created_by);
    ELSIF NEW.payment_type = 'outbound' THEN -- صرف لمورد
        INSERT INTO transactions (transaction_date, description, debit_account_id, credit_account_id, amount, reference_type, reference_id, created_by)
        VALUES (NEW.payment_date, 'سند صرف للمورد ' || NEW.contact_id, v_ap_account_id, v_cash_bank_account_id, NEW.amount, 'payment', NEW.id, NEW.created_by);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_create_payment_transactions
AFTER INSERT ON payments
FOR EACH ROW EXECUTE FUNCTION create_payment_transactions();
