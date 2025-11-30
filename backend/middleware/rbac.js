// backend\middleware\rbac.js

function allowRole(roles) {
    return (req, res, next) => {
        if (!req.user) {
            console.log("❌ RBAC: No user found");
            return res.status(401).json({ message: "User not authenticated" });
        }

        // Convert single role to array for consistent handling
        if (!Array.isArray(roles)) {
            roles = [roles];
        }

        console.log("🔍 RBAC Debug:");
        console.log("   - User ID:", req.user._id);
        console.log("   - User Email:", req.user.email);
        console.log("   - User Role:", req.user.role);
        console.log("   - Required Roles:", roles);
        console.log("   - Role Match:", roles.includes(req.user.role));

        if (!roles.includes(req.user.role)) {
            console.log("❌ RBAC: Role mismatch");
            return res.status(403).json({
                message: `Access denied. Required roles: ${roles.join(', ')}, User role: ${req.user.role}`
            });
        }

        console.log("✅ RBAC: Access granted");
        next();
    };
}

// Optional: Create specific role validators for common use cases
const allowTeacherOrAdmin = allowRole(['teacher', 'admin']);
const allowStudentOrTeacher = allowRole(['student', 'teacher']);
const allowAdmin = allowRole('admin');

module.exports = { 
    allowRole, 
    allowTeacherOrAdmin, 
    allowStudentOrTeacher, 
    allowAdmin 
};