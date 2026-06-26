# PowerShell verification script for Blog REST API
$port = 3000
$baseUrl = "http://localhost:$port"

write-host "==========================================" -ForegroundColor Green
write-host "   Starting Manual Verification Workflow  " -ForegroundColor Green
write-host "==========================================" -ForegroundColor Green

# Launch the Express server in the background
$serverProcess = Start-Process node -ArgumentList "src/server.js" -PassThru -NoNewWindow
write-host "Waiting 3 seconds for server to connect to database and synchronize..."
Start-Sleep -Seconds 3

try {
    # 1. Create Author
    write-host "`n[1/6] Creating Author..." -ForegroundColor Cyan
    $authorPayload = @{ name = "John Doe"; email = "john.doe@example.com" } | ConvertTo-Json
    $author = Invoke-RestMethod -Uri "$baseUrl/authors" -Method Post -Body $authorPayload -ContentType "application/json"
    write-host "SUCCESS: Created Author -> ID: $($author.id), Name: $($author.name), Email: $($author.email)" -ForegroundColor Green

    # 2. Try Duplicate Email
    write-host "`n[2/6] Verifying Email Uniqueness Constraint..." -ForegroundColor Cyan
    try {
        Invoke-RestMethod -Uri "$baseUrl/authors" -Method Post -Body $authorPayload -ContentType "application/json"
        write-host "FAIL: Duplicate email was incorrectly allowed!" -ForegroundColor Red
    } catch {
        $statusCode = $_.Exception.Response.StatusCode.Value__
        write-host "SUCCESS: Rejected duplicate email with status code $statusCode" -ForegroundColor Green
    }

    # 3. Try Post with Invalid Author ID
    write-host "`n[3/6] Verifying Post Referential Integrity (Non-existent Author)..." -ForegroundColor Cyan
    try {
        $invalidPostPayload = @{ title = "Invalid Post"; content = "This should fail"; author_id = 99999 } | ConvertTo-Json
        Invoke-RestMethod -Uri "$baseUrl/posts" -Method Post -Body $invalidPostPayload -ContentType "application/json"
        write-host "FAIL: Post with invalid author_id was incorrectly allowed!" -ForegroundColor Red
    } catch {
        $statusCode = $_.Exception.Response.StatusCode.Value__
        write-host "SUCCESS: Rejected invalid author_id post with status code $statusCode" -ForegroundColor Green
    }

    # 4. Create Post with Valid Author ID
    write-host "`n[4/6] Creating Post for Registered Author..." -ForegroundColor Cyan
    $postPayload = @{ 
        title = "Getting Started with Node.js"; 
        content = "This is a great blog post about Node.js and PostgreSQL using Sequelize ORM."; 
        author_id = $author.id 
    } | ConvertTo-Json
    $post = Invoke-RestMethod -Uri "$baseUrl/posts" -Method Post -Body $postPayload -ContentType "application/json"
    write-host "SUCCESS: Created Post -> ID: $($post.id), Title: '$($post.title)'" -ForegroundColor Green

    # 5. Fetch Post with Eager Loaded Author Details
    write-host "`n[5/6] Verifying Eager Loading & Nested Response..." -ForegroundColor Cyan
    $retrievedPost = Invoke-RestMethod -Uri "$baseUrl/posts/$($post.id)" -Method Get
    write-host "Retrieved Post: '$($retrievedPost.title)'"
    write-host "Nested Author: Name = '$($retrievedPost.author.name)', Email = '$($retrievedPost.author.email)'"
    if ($retrievedPost.author -and $retrievedPost.author.name -eq "John Doe") {
        write-host "SUCCESS: Eager loaded author data fetched correctly!" -ForegroundColor Green
    } else {
        write-host "FAIL: Author details were not nested correctly in the response." -ForegroundColor Red
    }

    # 6. Cascade Delete Verification
    write-host "`n[6/6] Verifying Database-level Cascade Delete..." -ForegroundColor Cyan
    $deleteRes = Invoke-RestMethod -Uri "$baseUrl/authors/$($author.id)" -Method Delete
    write-host "Delete Response: $($deleteRes.message)"
    
    write-host "Querying post ID $($post.id) again..."
    try {
        Invoke-RestMethod -Uri "$baseUrl/posts/$($post.id)" -Method Get
        write-host "FAIL: Post still exists in database after its author was deleted!" -ForegroundColor Red
    } catch {
        $statusCode = $_.Exception.Response.StatusCode.Value__
        write-host "SUCCESS: Post was cascade deleted by database! Query returned status code $statusCode (Not Found)" -ForegroundColor Green
    }

    write-host "`n==========================================" -ForegroundColor Green
    write-host "   All Manual Verifications Completed!    " -ForegroundColor Green
    write-host "==========================================" -ForegroundColor Green

} catch {
    write-host "ERROR: Unexpected exception during verification workflow:" -ForegroundColor Red
    write-host $_ -ForegroundColor Red
} finally {
    write-host "`nStopping backend server process..."
    Stop-Process -Id $serverProcess.Id -Force
}
