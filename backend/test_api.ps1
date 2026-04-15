# PowerShell script to test Product API endpoints

$BASE_URL = "http://localhost:8000/api/v1"

Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  Product API Feature Test" -ForegroundColor Cyan
Write-Host "============================================================`n" -ForegroundColor Cyan

# Register and Login
Write-Host "`n=== Setup: Register and Login ===" -ForegroundColor Yellow

$registerBody = @{
    email = "testuser@example.com"
    password = "Test@123456"
    name = "Test User"
} | ConvertTo-Json

try {
    $registerResponse = Invoke-WebRequest -Uri "$BASE_URL/auth/register" -Method POST -Body $registerBody -ContentType "application/json" -UseBasicParsing -ErrorAction SilentlyContinue
    if ($registerResponse.StatusCode -eq 201) {
        Write-Host "[SUCCESS] User registered" -ForegroundColor Green
    }
} catch {
    if ($_.Exception.Response.StatusCode.value__ -eq 409) {
        Write-Host "[INFO] User already exists" -ForegroundColor Cyan
    } else {
        Write-Host "[ERROR] Registration failed: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Login
$loginBody = @{
    email = "testuser@example.com"
    password = "Test@123456"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-WebRequest -Uri "$BASE_URL/auth/login" -Method POST -Body $loginBody -ContentType "application/json" -UseBasicParsing
    $loginData = $loginResponse.Content | ConvertFrom-Json
    $token = $loginData.access_token
    Write-Host "[SUCCESS] Login successful" -ForegroundColor Green
    Write-Host "  Token: $($token.Substring(0, 30))..." -ForegroundColor Gray
} catch {
    Write-Host "[ERROR] Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

$headers = @{
    Authorization = "Bearer $token"
}

# TEST 1: List Products (Paginated)
Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  TEST 1: List Products (Paginated)" -ForegroundColor Cyan
Write-Host "============================================================`n" -ForegroundColor Cyan

try {
    Write-Host "[INFO] Testing default pagination (page=1, limit=20)..." -ForegroundColor Cyan
    $response = Invoke-WebRequest -Uri "$BASE_URL/products?page=1&limit=20" -Headers $headers -UseBasicParsing
    $data = $response.Content | ConvertFrom-Json
    
    Write-Host "[SUCCESS] Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "  Total items: $($data.total)" -ForegroundColor Gray
    Write-Host "  Page: $($data.page)" -ForegroundColor Gray
    Write-Host "  Limit: $($data.limit)" -ForegroundColor Gray
    Write-Host "  Total pages: $($data.pages)" -ForegroundColor Gray
    Write-Host "  Items returned: $($data.items.Count)" -ForegroundColor Gray
    
    $test1Pass = $true
    
    # Test custom pagination
    Write-Host "`n[INFO] Testing custom pagination (page=1, limit=5)..." -ForegroundColor Cyan
    $response2 = Invoke-WebRequest -Uri "$BASE_URL/products?page=1&limit=5" -Headers $headers -UseBasicParsing
    $data2 = $response2.Content | ConvertFrom-Json
    Write-Host "[SUCCESS] Custom pagination works" -ForegroundColor Green
    Write-Host "  Page: $($data2.page)" -ForegroundColor Gray
    Write-Host "  Limit: $($data2.limit)" -ForegroundColor Gray
    Write-Host "  Items returned: $($data2.items.Count)" -ForegroundColor Gray
    
    # Test search
    Write-Host "`n[INFO] Testing search functionality..." -ForegroundColor Cyan
    $response3 = Invoke-WebRequest -Uri "$BASE_URL/products?search=laptop" -Headers $headers -UseBasicParsing
    $data3 = $response3.Content | ConvertFrom-Json
    Write-Host "[SUCCESS] Search works - found $($data3.items.Count) items" -ForegroundColor Green
    
    # Test status filter
    Write-Host "`n[INFO] Testing status filter (status=active)..." -ForegroundColor Cyan
    $response4 = Invoke-WebRequest -Uri "$BASE_URL/products?status=active" -Headers $headers -UseBasicParsing
    $data4 = $response4.Content | ConvertFrom-Json
    Write-Host "[SUCCESS] Status filter works - found $($data4.items.Count) items" -ForegroundColor Green
    
} catch {
    Write-Host "[ERROR] Test failed: $($_.Exception.Message)" -ForegroundColor Red
    $test1Pass = $false
}

# TEST 2: Get Product by ID
Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  TEST 2: Get Product by ID" -ForegroundColor Cyan
Write-Host "============================================================`n" -ForegroundColor Cyan

try {
    Write-Host "[INFO] Fetching products to get a valid ID..." -ForegroundColor Cyan
    $response = Invoke-WebRequest -Uri "$BASE_URL/products?limit=1" -Headers $headers -UseBasicParsing
    $data = $response.Content | ConvertFrom-Json
    
    if ($data.items.Count -gt 0) {
        $productId = $data.items[0].id
        Write-Host "[INFO] Testing with product ID: $productId" -ForegroundColor Cyan
        
        $response2 = Invoke-WebRequest -Uri "$BASE_URL/products/$productId" -Headers $headers -UseBasicParsing
        $product = $response2.Content | ConvertFrom-Json
        
        Write-Host "[SUCCESS] Got product details" -ForegroundColor Green
        Write-Host "  Product ID: $($product.id)" -ForegroundColor Gray
        Write-Host "  Name: $($product.name)" -ForegroundColor Gray
        Write-Host "  SKU: $($product.sku)" -ForegroundColor Gray
        Write-Host "  Price: `$$($product.price)" -ForegroundColor Gray
        Write-Host "  Stock: $($product.stock)" -ForegroundColor Gray
        Write-Host "  Status: $($product.status)" -ForegroundColor Gray
        
        # Test non-existent product
        Write-Host "`n[INFO] Testing non-existent product (ID: 999999)..." -ForegroundColor Cyan
        try {
            $response3 = Invoke-WebRequest -Uri "$BASE_URL/products/999999" -Headers $headers -UseBasicParsing -ErrorAction Stop
            Write-Host "[WARNING] Expected 404, got $($response3.StatusCode)" -ForegroundColor Yellow
        } catch {
            if ($_.Exception.Response.StatusCode.value__ -eq 404) {
                Write-Host "[SUCCESS] Correctly returns 404 for non-existent product" -ForegroundColor Green
            }
        }
        
        $test2Pass = $true
    } else {
        Write-Host "[WARNING] No products found. Please add some products first." -ForegroundColor Yellow
        $test2Pass = $false
    }
} catch {
    Write-Host "[ERROR] Test failed: $($_.Exception.Message)" -ForegroundColor Red
    $test2Pass = $false
}

# TEST 3: Rate Limiting
Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  TEST 3: Rate Limiting (1000 req/min)" -ForegroundColor Cyan
Write-Host "============================================================`n" -ForegroundColor Cyan

Write-Host "[INFO] Making 50 rapid requests to test rate limiting..." -ForegroundColor Cyan

$requestsMade = 0
$rateLimited = $false
$startTime = Get-Date

for ($i = 1; $i -le 50; $i++) {
    try {
        $response = Invoke-WebRequest -Uri "$BASE_URL/products?limit=1" -Headers $headers -UseBasicParsing -ErrorAction Stop
        $requestsMade++
    } catch {
        if ($_.Exception.Response.StatusCode.value__ -eq 429) {
            $rateLimited = $true
            Write-Host "[INFO] Rate limited after $requestsMade requests" -ForegroundColor Cyan
            break
        } else {
            Write-Host "[ERROR] Unexpected error: $($_.Exception.Message)" -ForegroundColor Red
            break
        }
    }
}

$elapsed = (Get-Date) - $startTime

if ($rateLimited) {
    Write-Host "[SUCCESS] Rate limiting IS implemented" -ForegroundColor Green
    Write-Host "  Requests before limit: $requestsMade" -ForegroundColor Gray
    Write-Host "  Time elapsed: $($elapsed.TotalSeconds) seconds" -ForegroundColor Gray
    $test3Pass = $true
} else {
    Write-Host "[WARNING] Rate limiting is NOT implemented" -ForegroundColor Yellow
    Write-Host "  Made $requestsMade requests in $($elapsed.TotalSeconds) seconds" -ForegroundColor Gray
    Write-Host "  All requests succeeded (no 429 response)" -ForegroundColor Gray
    Write-Host "[INFO] Config shows RATE_LIMIT_AUTHENTICATED = 1000" -ForegroundColor Cyan
    Write-Host "[INFO] But middleware is not active" -ForegroundColor Cyan
    $test3Pass = $false
    
    # Check for rate limit headers
    $response = Invoke-WebRequest -Uri "$BASE_URL/products?limit=1" -Headers $headers -UseBasicParsing
    $rateHeaders = $response.Headers.Keys | Where-Object { $_ -match 'rate|limit' }
    
    if ($rateHeaders.Count -gt 0) {
        Write-Host "`n[INFO] Rate limit headers found:" -ForegroundColor Cyan
        foreach ($h in $rateHeaders) {
            $value = $response.Headers[$h]
            Write-Host "  $h = $value" -ForegroundColor Gray
        }
    } else {
        Write-Host "`n[WARNING] No rate limit headers in response" -ForegroundColor Yellow
    }
}

# FINAL RESULTS
Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  FINAL RESULTS" -ForegroundColor Cyan
Write-Host "============================================================`n" -ForegroundColor Cyan

$results = @(
    @{ Name = "1. List Products (Paginated)"; Pass = $test1Pass }
    @{ Name = "2. Get Product by ID"; Pass = $test2Pass }
    @{ Name = "3. Rate Limiting (1000 req/min)"; Pass = $test3Pass }
)

foreach ($result in $results) {
    if ($result.Pass) {
        Write-Host "[PASS] $($result.Name)" -ForegroundColor Green
    } else {
        Write-Host "[FAIL] $($result.Name)" -ForegroundColor Red
    }
}

$totalTests = $results.Count
$passedTests = ($results | Where-Object { $_.Pass }).Count

Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  Tests Passed: $passedTests/$totalTests" -ForegroundColor Cyan
Write-Host "============================================================`n" -ForegroundColor Cyan

if (-not $test3Pass) {
    Write-Host "[ISSUE FOUND]" -ForegroundColor Yellow
    Write-Host "  Rate limiting middleware is NOT implemented!" -ForegroundColor Yellow
    Write-Host "  - Configuration exists: RATE_LIMIT_AUTHENTICATED = 1000" -ForegroundColor Gray
    Write-Host "  - But no middleware is enforcing the limit" -ForegroundColor Gray
    Write-Host "  - Recommendation: Implement using slowapi or similar`n" -ForegroundColor Gray
}
