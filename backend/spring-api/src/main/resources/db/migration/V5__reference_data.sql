-- ---------------------------------------------------------------------------
-- V5 — reference data only: roles, permissions and their mapping.
-- No business records, no customers, no rates, no users. The single owner
-- account is created at first start from BOOTSTRAP_ADMIN_* environment values.
-- ---------------------------------------------------------------------------

INSERT INTO permissions (code, description) VALUES
    ('user:read',    'View users and roles'),
    ('user:write',   'Create and modify users and role assignments'),
    ('booking:read', 'View bookings'),
    ('booking:update', 'Change booking status and notes'),
    ('machine:read', 'View machinery records'),
    ('machine:write','Create and modify machinery records'),
    ('cms:read',     'View CMS content'),
    ('cms:write',    'Create, edit and publish CMS content'),
    ('finance:read', 'View financial records'),
    ('finance:write','Record financial transactions'),
    ('report:read',  'View reports'),
    ('audit:read',   'View the audit log'),
    ('ai:use',       'Use the AI assistant');

INSERT INTO roles (code, name, description) VALUES
    ('OWNER',      'Owner',      'Full control of the platform'),
    ('MANAGER',    'Manager',    'Runs bookings, machinery and content'),
    ('ACCOUNTANT', 'Accountant', 'Finance and reporting'),
    ('OPERATOR',   'Operator',   'Field staff: reads bookings and machinery');

-- OWNER: every permission
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p WHERE r.code = 'OWNER';

-- MANAGER
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN (
    'user:read', 'booking:read', 'booking:update', 'machine:read', 'machine:write',
    'cms:read', 'cms:write', 'report:read', 'ai:use'
)
WHERE r.code = 'MANAGER';

-- ACCOUNTANT
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN ('finance:read', 'finance:write', 'report:read', 'booking:read')
WHERE r.code = 'ACCOUNTANT';

-- OPERATOR
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN ('booking:read', 'machine:read')
WHERE r.code = 'OPERATOR';
