#The Problem Design a system for managing Amazon Lockers in a city.
#Lockers come in three sizes: Small, Medium, and Large.Packages have a specific size and a unique tracking ID.
#The system must dynamically find and allocate the smallest available locker that fits the package.
#Upon delivery, a unique 6-digit PIN is generated. 
#The package can only be picked up by entering the correct matching PIN.
import random

# =====================================================================
# 1. DOMAIN MODELS
# =====================================================================
class LockerSize:
    SMALL = 1
    MEDIUM = 2
    LARGE = 3

class Package:
    def __init__(self, package_id: str, size: int):
        self.package_id = package_id
        self.size = size

class Locker:
    def __init__(self, locker_id: str, size: int):
        self.locker_id = locker_id
        self.size = size
        self.is_occupied = False
        self.current_package = None
        self.pin = None 
        self.failed_attempts = 0 

    def pack(self, package: Package) -> str:
        if self.is_occupied:
            raise ValueError(f"Locker {self.locker_id} is already occupied.")
        if package.size > self.size:
            raise ValueError("Package is too large for this locker.")
            
        self.is_occupied = True
        self.current_package = package
        self.pin = str(random.randint(100000, 999999))
        self.failed_attempts = 0
        return self.pin

    def unpack(self) -> Package:
        if not self.is_occupied:
            raise ValueError("Cannot unpack an empty locker.")
        pkg = self.current_package
        self.is_occupied = False
        self.current_package = None
        self.pin = None
        self.failed_attempts = 0
        return pkg


# =====================================================================
# 2. MOCK DATABASE LAYER (Simulating DynamoDB/CosmosDB)
# =====================================================================
class MockDatabase:
    def __init__(self):
        # Simulated database tables using Python dictionaries
        self._locker_table = {}
        self._audit_log = []

    def save_locker(self, locker: Locker):
        """Simulates an UPSERT (Update/Insert) operation in a database."""
        self._locker_table[locker.locker_id] = locker
        self.log_event("SYSTEM", f"Locker {locker.locker_id} state updated in DB.")

    def get_all_lockers(self):
        """Simulates fetching all locker records (Table Scan)."""
        return list(self._locker_table.values())

    def get_locker_by_id(self, locker_id: str) -> Locker:
        """Simulates a primary key lookup."""
        return self._locker_table.get(locker_id, None)

    def log_event(self, actor: str, message: str):
        """Simulates an append-only transaction/audit log."""
        self._audit_log.append(f"[{actor.upper()}]: {message}")

    def print_audit_logs(self):
        """Utility method to inspect database activity."""
        print("\n--- DATABASE AUDIT LOGS ---")
        for log in self._audit_log:
            print(log)


# =====================================================================
# 3. BUSINESS LOGIC LAYER
# =====================================================================
class LockerSystem:
    def __init__(self, db: MockDatabase):
        self.db = db  # Dependency Injection of the database layer

    def register_new_locker(self, locker: Locker):
        """Adds a physical locker unit to the system database."""
        self.db.save_locker(locker)

    def assign_package(self, package: Package) -> str:
        # Fetch fresh data from our simulated database
        all_lockers = self.db.get_all_lockers()
        
        suitable_lockers = [
            l for l in all_lockers 
            if not l.is_occupied and l.size >= package.size
        ]
        if not suitable_lockers:
            self.db.log_event("SYSTEM", f"Failed allocation for {package.package_id}: No Locker Space.")
            return "No available lockers for this size."
        
        suitable_lockers.sort(key=lambda x: x.size)
        best_locker = suitable_lockers[0]
        
        try:
            pin = best_locker.pack(package)
            # Sync the altered object state back to the Database
            self.db.save_locker(best_locker)
            self.db.log_event("SYSTEM", f"Assigned {package.package_id} to {best_locker.locker_id}")
            return f"Package {package.package_id} placed in Locker {best_locker.locker_id}. PIN: {pin}"
        except ValueError as e:
            return f"Allocation failed: {str(e)}"

    def pickup_package(self, locker_id: str, pin: str) -> str:
        # Fetch the active locker state from the Database
        locker = self.db.get_locker_by_id(locker_id)
        
        if not locker:
            return "Locker not found."
        if not locker.is_occupied:
            return "Locker is empty."
        if locker.failed_attempts >= 3:
            return "Locker is locked down due to too many failed attempts. Contact support."
        
        if locker.pin == pin:
            pkg = locker.unpack()
            self.db.save_locker(locker)  # Sync empty state to DB
            self.db.log_event(pkg.package_id, f"Successfully retrieved from {locker_id}")
            return f"Pickup successful! Retrieved Package: {pkg.package_id}"
        else:
            locker.failed_attempts += 1
            self.db.save_locker(locker)  # Sync failed attempts increment to DB
            self.db.log_event("USER", f"Failed pickup attempt on {locker_id}. Bad PIN.")
            return f"Invalid PIN. Remaining attempts: {3 - locker.failed_attempts}"


# =====================================================================
# 4. EXECUTION AND TESTING RUNTIME
# =====================================================================
if __name__ == "__main__":
    # Initialize DB and Core Services
    db_instance = MockDatabase()
    sys = LockerSystem(db_instance)

    # Provision Kiosk Infrastructure
    sys.register_new_locker(Locker("L1", LockerSize.SMALL))
    sys.register_new_locker(Locker("L2", LockerSize.MEDIUM))

    print("--- Test Case 1: Automatic Assignment & Successful Pickup ---")
    pkg1 = Package("PKG-AMZ-99", LockerSize.SMALL)
    receipt = sys.assign_package(pkg1)
    print(receipt) 

    # Dynamic extraction of the randomly generated PIN from string output
    generated_pin = receipt.split("PIN: ")[1]

    # Attempt immediate successful delivery extraction
    print(sys.pickup_package("L1", generated_pin))

    print("\n--- Test Case 2: Brute Force Attempt & Security Lockout ---")
    pkg2 = Package("PKG-AMZ-100", LockerSize.SMALL)
    receipt2 = sys.assign_package(pkg2)
    print(receipt2)

    # Execute 4 incorrect attempts to trigger database-backed lockdown state
    print(sys.pickup_package("L1", "000000"))
    print(sys.pickup_package("L1", "111111"))
    print(sys.pickup_package("L1", "222222"))
    print(sys.pickup_package("L1", "333333")) # Lockdown triggered

    # Print the database transactions to verify state tracking works under the hood
    db_instance.print_audit_logs()
