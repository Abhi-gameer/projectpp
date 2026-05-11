# Update EmployeeOnboarding.tsx with 12th and Degree details

$filePath = "c:\Users\Chithrashree J\Videos\hrmsai\project\src\pages\EmployeeOnboarding.tsx"
$content = Get-Content $filePath -Raw

# Add new fields to FS interface
$newFSFields = @"
  twelfth_college: string; twelfth_percentage: string; twelfth_stream: string; twelfth_combination: string;
  degree_course: string; degree_college: string; degree_percentage: string; degree_branch: string;
"@

# Find the FS interface and add new fields
$pattern = '(interface FS \{[^}]*client_component: string; client_location: string; certificate_provided: string;)'
$replacement = '${1}' + "`n" + '  twelfth_college: string; twelfth_percentage: string; twelfth_stream: string; twelfth_combination: string;' + "`n" + '  degree_course: string; degree_college: string; degree_percentage: string; degree_branch: string;'
$content = $content -replace $pattern, $replacement

# Save the file
Set-Content $filePath $content -NoNewline

Write-Host "File updated successfully!"
